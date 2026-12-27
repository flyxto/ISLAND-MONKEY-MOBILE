/** Only the developer tools use these: the error overlay, and the connection to the computer running Metro. */
const DEVELOPER_PERMISSIONS = ['android.permission.SYSTEM_ALERT_WINDOW', 'android.permission.ACCESS_LOCAL_NETWORK'];

/** Settings are in app.json. This removes the developer permissions from the preview and store builds. */
module.exports = ({ config }) => {
  const profile = process.env.EAS_BUILD_PROFILE;
  if (!profile || profile === 'development') return config;
  return {
    ...config,
    android: { ...config.android, blockedPermissions: [...config.android.blockedPermissions, ...DEVELOPER_PERMISSIONS] },
  };
};
