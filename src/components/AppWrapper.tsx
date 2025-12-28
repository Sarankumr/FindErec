import React, {useEffect, useRef} from 'react';
import {Linking, AppState, Share} from 'react-native';
import {EventEmitter} from 'fbemitter';

export const deeplinkEmitter = new EventEmitter();

export default function AppWrapper({children}) {
  const appState = useRef(AppState.currentState);

  useEffect(() => {
    const checkDeepLink = async () => {
      const url = await Linking.getInitialURL(); // or check manually if needed
// console.log("fffffffffff", url)
      const path = url?.replace('finderecapp://', '');
      // console.log(path, 'path')
      if (path === 'HomeScreen') {
        Share.share({
          message: url,
          title: 'Deep Link',
          url: url,
        })
          .then(() => {
            // console.log('Shared successfully');
          })
          .catch(error => {
            console.error('Error sharing:', error);
          });
        deeplinkEmitter.emit('deeplink', url);
      }
      //   if (url) {
      //     Share.share({
      //       message: url,
      //       title: 'Deep Link',
      //       url: url,
      //     })
      //       .then(() => {
      //         console.log('Shared successfully');
      //       })
      //       .catch(error => {
      //         console.error('Error sharing:', error);
      //       });
      //     console.log('Initial URL:', url);
      //     // Handle the deep link URL here
      //     // For example, navigate to a specific screen or perform an action
      //     // deeplinkEmitter.emit('deeplink', url); // emit every time
      //     // You can also navigate to a specific screen using your navigation library
      //     // For example, if using React Navigation:
      //     // navigationRef.current?.navigate('YourScreen', { url });
      //     // Or use the deeplinkEmitter to emit the event
      //     //
      //     //
      //     // deeplinkEmitter.emit('deeplink', url); // emit every time
      //     // Share.share({
      //     //   message: url,
      //     //   title: 'Deep Link',
      //     deeplinkEmitter.emit('deeplink', url); // emit every time
      //   }
    };

    const handleDeepLink = ({url}) => {
      // console.log('Linking event:', url);
      deeplinkEmitter.emit('deeplink', url); // emit every time
    };

    const appStateListener = AppState.addEventListener(
      'change',
      nextAppState => {
        if (
          appState.current.match(/inactive|background/) &&
          nextAppState === 'active'
        ) {
          // App came to foreground, recheck the URL
          checkDeepLink();
        }
        appState.current = nextAppState;
      },
    );

    const urlListener = Linking.addEventListener('url', handleDeepLink);
    // console.log(urlListener, 'urlListener')

    return () => {
      urlListener.remove();
      appStateListener.remove();
    };
  }, []);

  return children;
}
