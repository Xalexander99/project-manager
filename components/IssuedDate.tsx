"use client";
import { useEffect, useState } from "react";

export function IssuedDate() {
  const [date, setDate] = useState("");
  useEffect(() => {
    setDate(new Date().toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" }));
  }, []);
  return <>{date}</>;
}
