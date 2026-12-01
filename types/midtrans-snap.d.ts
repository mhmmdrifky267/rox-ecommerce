// types/midtrans-snap.d.ts
//
// SATU-SATUNYA deklarasi window.snap di seluruh project. Sebelumnya
// dideklarasikan di dua file berbeda dengan tipe yang tidak sama, dan itu
// bikin TypeScript error "All declarations of 'snap' must have identical modifiers".
// (File ini sengaja tanpa import/export agar berlaku global.)

interface Window {
  snap: {
    pay: (
      token: string,
      callbacks: {
        onSuccess?: (result: unknown) => void;
        onPending?: (result: unknown) => void;
        onError?: (result: unknown) => void;
        onClose?: () => void;
      }
    ) => void;
  };
}