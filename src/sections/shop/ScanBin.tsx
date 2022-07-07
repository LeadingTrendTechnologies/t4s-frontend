import React, { useState } from 'react';
import { QrReader } from 'react-qr-reader';

export const ScanBin = () => {
  const [data, setData] = useState('No result');
  return (
    <>
      <QrReader
        onResult={(result, error) => {
          console.log(result);
        }}
        constraints={{ facingMode: 'user' }}
      />
      <p>{data}</p>
    </>
  );
};
