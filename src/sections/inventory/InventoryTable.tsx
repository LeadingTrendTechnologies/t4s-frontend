import * as React from 'react';
import { styled } from '@mui/material/styles';
import {
  Container,
  StackProps,
  Stack,
  Card,
  TextField,
  Grid,
  InputAdornment,
  useTheme,
  useMediaQuery,
  Skeleton,
} from '@mui/material';
import { ResponsiveTable } from 'src/components/table/ResponsiveTable';
import { Icon } from '@iconify/react';
import { useEffect, useState } from 'react';
import { TableProps, Row, ResponsiveTableProps } from 'src/@types/table';

const ContentStyle = styled((props: StackProps) => <Stack spacing={5} {...props} />)(
  ({ theme }) => ({
    zIndex: 10,
    margin: 'auto',
    position: 'relative',
    [theme.breakpoints.up('sm')]: {
      paddingTop: theme.spacing(10),
      paddingBottom: theme.spacing(15),
    },
  })
);

const InventoryTable: React.FC<ResponsiveTableProps> = (props) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.only('xs'));

  const [data, setData] = useState<Row[]>([]);
  const [searchText, setSearchText] = useState<string>('');

  useEffect(() => {
    if (props.rows) {
      setData(props.rows);
    }
  }, [props.rows]);

  useEffect(() => {
    if (searchText) {
      setData(
        props.rows.filter((row) => {
          const rowValues = Object.values(row);
          for (let index = 0; index < rowValues.length; index++) {
            if (JSON.stringify(rowValues[index]).toLowerCase().includes(searchText.toLowerCase())) {
              return true;
            }
          }

          return false;
        })
      );
    } else {
      setData(props.rows);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  return (
    <Container disableGutters={isMobile}>
      <ContentStyle>
        <Card variant="outlined" sx={{ borderRadius: isMobile ? 0 : '6px' }}>
          <Grid
            container
            sx={{
              mt: 3,
              px: 3,
              pb: 3,
              borderBottom: isMobile ? 'thin solid rgba(0, 0, 0, 0.12)' : '',
            }}
            justifyContent="flex-start"
          >
            {!props.isLoading ? (
              <TextField
                fullWidth={isMobile}
                label="Search"
                sx={{ width: isMobile ? '100%' : '400px' }}
                onChange={(e) => setSearchText(e.target.value)}
                value={searchText}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      {searchText && (
                        <Icon
                          icon="bi:x-lg"
                          width={20}
                          style={{ marginRight: '0.5rem' }}
                          onClick={() => setSearchText('')}
                        />
                      )}
                      <Icon icon="ant-design:search-outlined" width={25} />
                    </InputAdornment>
                  ),
                }}
              />
            ) : (
              <Skeleton
                animation="pulse"
                variant="rectangular"
                width={isMobile ? '100%' : '400px'}
                height={55}
                sx={{ borderRadius: '6px' }}
              />
            )}
          </Grid>

          <ResponsiveTable {...props} rows={data} />
        </Card>
      </ContentStyle>
    </Container>
  );
};

export default InventoryTable;
