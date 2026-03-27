import React from 'react';
import { AppBar, Toolbar, Typography, Breadcrumbs, Link as MuiLink } from '@mui/material';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Link, useLocation } from 'react-router-dom';

const DRAWER_WIDTH = 240;

const pathToLabel = {
  '/dashboard': 'Dashboard',
  '/families': 'Families',
  '/alerts': 'Alerts',
  '/visits': 'Visits',
  '/events': 'Events',
  '/profile': 'Profile',
  '/settings': 'Settings'
};

export default function Header() {
  const location = useLocation();
  const pathSegments = location.pathname.split('/').filter(Boolean);

  const breadcrumbs = pathSegments.map((segment, index) => {
    const path = `/${pathSegments.slice(0, index + 1).join('/')}`;
    const label = pathToLabel[path] || segment;

    return {
      path,
      label,
      isLast: index === pathSegments.length - 1
    };
  });

  return (
    <AppBar
      position="fixed"
      color="default"
      elevation={1}
      sx={{
        width: `calc(100% - ${DRAWER_WIDTH}px)`,
        ml: `${DRAWER_WIDTH}px`,
        bgcolor: 'background.paper'
      }}
    >
      <Toolbar>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
          {breadcrumbs.map((crumb) =>
            crumb.isLast ? (
              <Typography key={crumb.path} color="text.primary">
                {crumb.label}
              </Typography>
            ) : (
              <MuiLink
                key={crumb.path}
                component={Link}
                to={crumb.path}
                underline="hover"
                color="inherit"
              >
                {crumb.label}
              </MuiLink>
            )
          )}
        </Breadcrumbs>
      </Toolbar>
    </AppBar>
  );
}
