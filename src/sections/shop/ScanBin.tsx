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
        // videoContainerStyle={{ width: '100%' }}
        // containerStyle={{ width: '100%' }}
        constraints={{ facingMode: 'user' }}
      />
      <p>{data}</p>
    </>
  );
};
