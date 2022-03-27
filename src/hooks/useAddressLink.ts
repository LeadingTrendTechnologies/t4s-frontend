import { useEffect, useState } from 'react';

const useAddressLinks = () => {
  const [addressLink, setAddressLink] = useState('');

  useEffect(() => {
    if (
      /* if we're on iOS, open in Apple Maps */
      navigator.platform.indexOf('iPhone') != -1 ||
      navigator.platform.indexOf('iPad') != -1 ||
      navigator.userAgent.includes('iPhone')
    )
      setAddressLink(
        'maps://maps.google.com/maps?daddr=41.57554492186497,-85.83140454459877&amp;ll='
      );
    else {
      setAddressLink(
        'https://maps.google.com/maps?daddr=41.57554492186497,-85.83140454459877&amp;ll='
      );
    }
  }, []);

  return addressLink;
};

export default useAddressLinks;
