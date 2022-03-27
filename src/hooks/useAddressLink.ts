import { useEffect, useState } from 'react';
import { latlng } from 'src/utils/getBaseInfo';

const useAddressLinks = () => {
  const [addressLink, setAddressLink] = useState('');

  useEffect(() => {
    if (
      /* if we're on iOS, open in Apple Maps */
      navigator.platform.indexOf('iPhone') != -1 ||
      navigator.platform.indexOf('iPad') != -1 ||
      navigator.userAgent.includes('iPhone')
    )
      setAddressLink(`maps://maps.google.com/maps?daddr=${latlng.lat},${latlng.lng}&amp;ll=`);
    else {
      setAddressLink(`https://maps.google.com/maps?daddr=${latlng.lat},${latlng.lng}&amp;ll=`);
    }
  }, []);

  return addressLink;
};

export default useAddressLinks;
