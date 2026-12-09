import { SpeedDial, SpeedDialAction, SpeedDialIcon, styled } from '@mui/material'
import { FC, useState } from 'react'
import appIcons from 'src/appIcons';
import Iconify from 'src/components/Iconify';
import useResponsive from 'src/hooks/useResponsive';

interface UpdateOptionsSpeedDialProps {
  onSaveChanges: VoidFunction;
  onCancelChanges: VoidFunction;
  toggleAddItems: VoidFunction;
}

const SpeedDialStyle = styled(SpeedDial)(({ theme }) => ({
  '& .MuiSpeedDial-actions': {
    '& .MuiSpeedDialAction-staticTooltip': {
      '& .MuiSpeedDialAction-staticTooltipLabel': {
        backgroundColor: theme.palette.grey[600],
        color: theme.palette.common.white,
      }
    }
  },
}));

const UpdateOptionsSpeedDial: FC<UpdateOptionsSpeedDialProps> = ({ onSaveChanges, onCancelChanges, toggleAddItems }) => {
  const isMobile = useResponsive('down', 'sm');

  const [openSpeedDial, setOpenSpeedDial] = useState<boolean>(false);

  const handleSpeedDialOpen = (event: object, reason: string) => {
    if (reason === 'focus' || (!isMobile && reason === 'mouseEnter')) {
      return;
    }

    if (!isMobile) {
      toggleAddItems();
      return;
    }

    setOpenSpeedDial(true);
  };

  const onDialClick = (callback: VoidFunction) => {
    setOpenSpeedDial(false);
    callback();
  }

  return (
    <SpeedDialStyle
      ariaLabel="Update Options"
      sx={{ position: 'fixed', bottom: 20, right: 16 }}
      icon={<SpeedDialIcon />}
      onClose={() => setOpenSpeedDial(false)}
      onOpen={handleSpeedDialOpen}
      open={openSpeedDial}
    >
      {[
        { icon: <Iconify icon={appIcons.save} width={32} height={32} />, name: 'Save', onClick: onSaveChanges },
        { icon: <Iconify icon={appIcons.plus} width={32} height={32} />, name: 'Add', onClick: toggleAddItems },
        { icon: <Iconify icon={appIcons.close} width={32} height={32} />, name: 'Cancel', onClick: onCancelChanges },
      ].map((action) => (
        <SpeedDialAction
          key={action.name}
          icon={action.icon}
          slotProps={{
            tooltip: { title: action.name, open: true },
            fab: {
              sx: {
                backgroundColor: '#637381',
                color: 'white',
              },
            },
          }}
          onClick={() => onDialClick(action.onClick)}
        />
      ))}
    </SpeedDialStyle>
  )
}

export default UpdateOptionsSpeedDial