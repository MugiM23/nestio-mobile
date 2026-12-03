/**
 * @format
 */

import { AppRegistry, LogBox } from 'react-native';
import App from './src/App';
import { name as appName } from './app.json';

// NativeWind's react-native-css-interop registers ImageBackground at import
// time, which triggers RN's deprecation warning. Not from app code — remove
// once NativeWind stops touching ImageBackground.
LogBox.ignoreLogs(['ImageBackground is deprecated']);

AppRegistry.registerComponent(appName, () => App);
