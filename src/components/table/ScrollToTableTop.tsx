import { Box, Fade, Fab, Tooltip } from '@mui/material';
import { RefObject, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Iconify from '../Iconify';
import appIcons from 'src/appIcons';

const SHOW_AFTER_PX = 240;
const BUTTON_SIZE = 56;
const VIEWPORT_GAP = 16;
const HEADER_CLEARANCE = 96;

type Placement = {
  visible: boolean;
  left: number;
  top: number;
};

type Props = {
  tableRef: RefObject<HTMLElement | null>;
};

function smoothScrollTo(target: number, frameRef: { current: number }) {
  cancelAnimationFrame(frameRef.current);

  const startY = window.scrollY;
  const distance = target - startY;
  if (Math.abs(distance) < 1) {
    return;
  }

  const duration = Math.min(800, Math.max(450, Math.abs(distance) / 2.5));
  const startTime = performance.now();

  const step = (now: number) => {
    const progress = Math.min(1, (now - startTime) / duration);
    const eased = 1 - Math.pow(1 - progress, 3);
    window.scrollTo(0, startY + distance * eased);
    if (progress < 1) {
      frameRef.current = requestAnimationFrame(step);
    }
  };

  frameRef.current = requestAnimationFrame(step);
}

export default function ScrollToTableTop({ tableRef }: Props) {
  const { t } = useTranslation(['common']);
  const [placement, setPlacement] = useState<Placement>({ visible: false, left: 0, top: 0 });
  const frameRef = useRef(0);

  useEffect(() => {
    const node = tableRef.current;
    if (!node) {
      return;
    }

    let frame = 0;

    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const outsideLeft = rect.right + 12;
      const fitsOutside = outsideLeft + BUTTON_SIZE <= window.innerWidth - VIEWPORT_GAP;
      let left = Math.round(
        fitsOutside
          ? outsideLeft
          : Math.max(VIEWPORT_GAP, rect.right - BUTTON_SIZE - 12)
      );
      const preferredTop = window.innerHeight - BUTTON_SIZE - 32;
      const minTop = Math.max(HEADER_CLEARANCE, rect.top + 8);
      const maxTop = Math.min(window.innerHeight - BUTTON_SIZE - VIEWPORT_GAP, rect.bottom - BUTTON_SIZE - 8);
      let top = Math.round(Math.min(Math.max(preferredTop, minTop), Math.max(minTop, maxTop)));

      const pageControls = node.querySelector('.MuiTablePagination-actions');
      if (pageControls) {
        const controlsRect = pageControls.getBoundingClientRect();
        const overlapsControls =
          top < controlsRect.bottom + 8 &&
          top + BUTTON_SIZE > controlsRect.top - 8 &&
          left < controlsRect.right + 8 &&
          left + BUTTON_SIZE > controlsRect.left - 8;

        if (overlapsControls) {
          const aboveControls = Math.round(controlsRect.top - BUTTON_SIZE - 12);
          if (aboveControls >= minTop) {
            top = aboveControls;
          } else {
            left = Math.round(Math.max(VIEWPORT_GAP, controlsRect.left - BUTTON_SIZE - 12));
          }
        }
      }

      const visible = rect.top < -SHOW_AFTER_PX && rect.bottom > HEADER_CLEARANCE + BUTTON_SIZE && maxTop >= minTop;

      setPlacement((current) => {
        if (current.visible === visible && current.left === left && current.top === top) {
          return current;
        }
        return { visible, left, top };
      });
    };

    const requestUpdate = () => {
      if (!frame) {
        frame = requestAnimationFrame(update);
      }
    };

    update();
    const observer = new ResizeObserver(requestUpdate);
    observer.observe(node);
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
    };
  }, [tableRef]);

  useEffect(() => () => cancelAnimationFrame(frameRef.current), []);

  const scrollToTableTop = () => {
    const node = tableRef.current;
    if (!node) {
      return;
    }

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    const margin = Number.parseFloat(window.getComputedStyle(node).scrollMarginTop) || 0;
    const target = Math.max(0, node.getBoundingClientRect().top + window.scrollY - margin);
    smoothScrollTo(target, frameRef);
  };

  const label = t('common:table.backToTop');

  return (
    <Fade in={placement.visible} unmountOnExit>
      <Box
        sx={{
          position: 'fixed',
          left: placement.left,
          top: placement.top,
          zIndex: (theme) => theme.zIndex.appBar,
        }}
      >
        <Tooltip title={label} placement="left">
          <Fab size="medium" color="primary" aria-label={label} onClick={scrollToTableTop}>
            <Iconify icon={appIcons.arrow.filled.up} width={24} height={24} />
          </Fab>
        </Tooltip>
      </Box>
    </Fade>
  );
}
