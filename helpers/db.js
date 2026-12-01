import FirestoreConfig from "@config/_firestoreConfig";
import { useCollection, fuego } from "@nandorojo/swr-firestore";
import { useEffect, useState } from "react";
import firebase from "firebase/";
import { deleteUndefinedValue, localstorageParser } from "./arrays";
export function getModUsuario(nombreModulo, userMod) {
  const { data } = useCollection("mods", {
    where: [
      ["idUsuario", "==", userMod ? userMod : fuego.auth().currentUser?.uid],
      ["nombre", "==", nombreModulo],
    ],
  });
  if (!data) return false;
  if (data.length == 0) return false;
  return data[0];
}

const FIRESTORE_SKIP_KEYS = new Set([
  "__snapshot",
  "_snapshot",
  "firestore",
  "_firestore",
  "_document",
]);

export function cleanFirestoreData(value, seen, depth) {
  seen = seen || new Set();
  depth = depth || 0;
  if (value === null) return null;
  if (value === undefined) return undefined;
  if (typeof value === "function") return undefined;
  if (value instanceof Date) return value;
  if (typeof value !== "object") return value;
  // Firestore Timestamp (o compatible)
  if (typeof value.toDate === "function") return value;
  // límite de profundidad defensivo
  if (depth > 12) return undefined;
  // detección de referencias circulares (solo ancestros)
  if (seen.has(value)) return undefined;
  seen.add(value);
  try {
    if (Array.isArray(value)) {
      const arr = [];
      for (const v of value) {
        const c = cleanFirestoreData(v, seen, depth + 1);
        arr.push(c === undefined ? null : c);
      }
      return arr;
    }
    const out = {};
    for (const k of Object.keys(value)) {
      if (FIRESTORE_SKIP_KEYS.has(k)) continue;
      const c = cleanFirestoreData(value[k], seen, depth + 1);
      if (c !== undefined) out[k] = c;
    }
    return out;
  } finally {
    seen.delete(value);
  }
}

export function addQueryApi(fnName, data) {
  //add row collection fuego
  if (data) {
    const aux = cleanFirestoreData(deleteUndefinedValue(data));
    return fuego.db.collection("queryApi").add({
      idUsuario: fuego.auth().currentUser?.uid,
      usermod: localStorage.getItem("usermod"),
      fnName,
      data: aux,
      estado: "PENDIENTE",
    });
  }
}
export function getCuentaFirestore() {
  const { data } = useCollection("cuentas", {
    where: [["idUsuarioFirestore", "==", fuego.auth().currentUser?.uid]],
  });

  if (data && data.length > 0) {
    return data[0];
  }
}
export function useModUsuario(nombreModulo) {
  const [mod, setMod] = useState(null);
  useEffect(() => {
    buscarMod(nombreModulo);
  }, [nombreModulo]);
  const buscarMod = async (nombreModulo) => {
    if (!fuego.auth().currentUser) return false;
    const data = await fuego.db
      .collection("mods")
      .where("idUsuario", "==", fuego.auth().currentUser.uid)
      .where("nombre", "==", nombreModulo)
      .get();
    if (data.empty) setMod(null);
    else setMod(data.docs[0].data());
  };
  return [mod, setMod];
}
export function Firebase() {
  const config = FirestoreConfig();
  const firestore = firebase.apps[0] ?? firebase.initializeApp(config);
  return firestore;
}
export function getValorDb({ coleccion, idRegistro, campo }) {
  const { data } = useCollection(coleccion, {
    where: [
      ["idUsuario", "==", fuego.auth().currentUser.uid],
      ["id", "==", idRegistro],
    ],
  });
  if (!data) return false;
  if (data.length == 0) return false;
  return data[0][campo];
}
