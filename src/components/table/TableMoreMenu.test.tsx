import { render, screen } from '@testing-library/react';
import { MenuItem } from '@mui/material';
import ThemeProvider from 'src/theme';
import TableMoreMenu from './TableMoreMenu';

describe('TableMoreMenu', () => {
  it('TableMoreMenu_open_showsEditAction', () => {
    render(
      <ThemeProvider>
        <TableMoreMenu
          open={document.body}
          actions={
            <>
              <MenuItem>Delete</MenuItem>
              <MenuItem>View / Edit</MenuItem>
            </>
          }
        />
      </ThemeProvider>
    );

    expect(screen.getByRole('menuitem', { name: 'View / Edit' })).toBeInTheDocument();
  });
});
