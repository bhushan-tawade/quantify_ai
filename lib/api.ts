// // lib/api.ts

// export async function auditTools(payload: AuditRequest) {
//   const res = await fetch("/api/audit", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//     },
//     body: JSON.stringify(payload),
//   });

//   if (!res.ok) {
//     throw new Error("Audit failed");
//   }

//   return res.json();
// }