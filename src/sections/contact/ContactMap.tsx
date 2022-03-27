// @mui
import { styled } from '@mui/material/styles';

// config
import { GOOGLE_MAPS } from '../../config';
import { latlng } from 'src/utils/getBaseInfo';

// components
import GoogleMapReact from 'google-map-react';
import LogoImage from 'src/assets/compressed-logo.png';

// ----------------------------------------------------------------------

const RootStyle = styled('div')(({ theme }) => ({
  zIndex: 0,
  height: 560,
  overflow: 'hidden',
  position: 'relative',
  borderRadius: theme.shape.borderRadius,
  '& .mapboxgl-ctrl-logo, .mapboxgl-ctrl-bottom-right': {
    display: 'none',
  },
}));

// ----------------------------------------------------------------------

const Wrapper = styled('div')(({ theme }) => ({
  position: 'absolute',
  top: '100%',
  left: '100%',
  width: '40px',
  height: '40px',
  backgroundImage: `url(${LogoImage})`,
  backgroundSize: 'cover',
  userSelect: 'none',
  transform: 'translate(-50%, -50%)',
  '&:hover': {
    zIndex: 1,
  },
}));

const Marker = () => <Wrapper />;

export default function ContactMap() {
  const defaultProps = {
    center: latlng,
    zoom: 15,
  };

  return (
    <RootStyle>
      <GoogleMapReact
        bootstrapURLKeys={{ key: GOOGLE_MAPS || '' }}
        defaultCenter={defaultProps.center}
        defaultZoom={defaultProps.zoom}
        yesIWantToUseGoogleMapApiInternals
      >
        {/* @ts-ignore */}
        <Marker lat={defaultProps.center.lat} lng={defaultProps.center.lng} />
      </GoogleMapReact>
    </RootStyle>
  );
}
