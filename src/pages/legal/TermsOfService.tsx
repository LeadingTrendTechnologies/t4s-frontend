import { Box, Link, Typography } from '@mui/material';
import useAddress from 'src/hooks/useAddress';
import { PATH_PAGE } from 'src/routes/paths';
import { email } from 'src/utils/getBaseInfo';
import LegalPage, { LegalLink } from './LegalPage';

export default function TermsOfService() {
  const { address, link } = useAddress();

  return (
    <LegalPage title="Terms of Service">
      <Box sx={{ mb: 2 }}>
        <Typography variant="h3">Terms of Service</Typography>
        <Typography variant="body1">Last updated: December 8, 2026</Typography>
      </Box>
      <Typography variant="body1" sx={{ mb: 2 }}>
        These terms govern your use of the Tools-4-Schools website and the classroom-supply program
        it supports. By using the site, reserving a time, or checking out supplies, you agree to
        these terms.
      </Typography>

      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">Who we are</Typography>
        <Typography variant="body1">
          Tools-4-Schools (&quot;we&quot;, &quot;us&quot;) operates this website from{' '}
          <Link href={link} target="_blank" rel="noopener noreferrer">
            {address}
          </Link>
          . You can reach us at <Link href={`mailto:${email}`}>{email}</Link>.
        </Typography>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">The service</Typography>
        <Typography variant="body1">
          We provide free classroom supplies to teachers. The website lets teachers see inventory,
          reserve a shopping time, and check out supplies in person. We do not sell supplies, and
          we do not charge for a reservation or a checkout. How returns work is described in our{' '}
          <LegalLink to={PATH_PAGE.refund}>Refund Policy</LegalLink>.
        </Typography>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">Reservations and checkout</Typography>
        <Typography variant="body1">
          A reservation holds a time for you to shop. A reservation code identifies the teacher for
          that visit. During checkout, the site keeps the current shopper, cart, and a time limit
          in your browser so the visit can finish. Supplies depend on what has been donated. We may
          change inventory, hours, and reservation availability.
        </Typography>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">Accounts</Typography>
        <Typography variant="body1">
          Staff sign in to an admin account to run the program. You are responsible for activity
          under an account you control. Teacher shopping uses a reservation code or the teacher
          information you enter. It does not require a password account.
        </Typography>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">Acceptable use</Typography>
        <Typography variant="body1">
          Use the site for this program. Do not attempt to access another person&apos;s reservation,
          interfere with the site, or submit information you know is false.
        </Typography>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">Your information</Typography>
        <Typography variant="body1">
          Our <LegalLink to={PATH_PAGE.privacy}>Privacy Policy</LegalLink> describes the
          information we collect. Our <LegalLink to={PATH_PAGE.cookiePolicy}>Cookie Policy</LegalLink>{' '}
          describes what we store in your browser. You can ask us to delete personal information on
          the <LegalLink to={PATH_PAGE.dataDeletion}>data deletion</LegalLink> page.
        </Typography>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">Changes</Typography>
        <Typography variant="body1">
          We may update these terms. The date at the top of this page changes when we do. Continued
          use of the site after an update means you accept the updated terms.
        </Typography>
      </Box>

      <Box sx={{ mb: 2 }}>
        <Typography variant="h4">Contact</Typography>
        <Typography variant="body1">
          Questions about these terms can be sent to <Link href={`mailto:${email}`}>{email}</Link>.
        </Typography>
      </Box>
    </LegalPage>
  );
}
