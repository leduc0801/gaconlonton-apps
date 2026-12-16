import React from 'react';
import { View, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { WebView } from 'react-native-webview';
import gameHtml from './game/gameHtml';

// Gốc ảo cố định để localStorage (tiến độ, hồ sơ người chơi) được giữ lại giữa các lần mở app.
const ORIGIN = 'https://app.phicongtoanhoc.local/';

export default function App() {
  return (
    <View style={styles.root}>
      <StatusBar hidden />
      <WebView
        style={styles.root}
        originWhitelist={['*']}
        source={{ html: gameHtml, baseUrl: ORIGIN }}
        javaScriptEnabled
        domStorageEnabled
        bounces={false}
        scrollEnabled={false}
        overScrollMode="never"
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        allowsLinkPreview={false}
        setSupportMultipleWindows={false}
        textInteractionEnabled={false}
        contentInsetAdjustmentBehavior="never"
        automaticallyAdjustContentInsets={false}
        allowsBackForwardNavigationGestures={false}
        keyboardDisplayRequiresUserAction={false}
        hideKeyboardAccessoryView
        opaque={false}
        dataDetectorTypes="none"
        // App cho trẻ em: không cho mở trang web bên ngoài.
        onShouldStartLoadWithRequest={(r) =>
          r.url.startsWith(ORIGIN) || r.url.startsWith('about:') || r.url.startsWith('data:') || r.url.startsWith('blob:')
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: '#0b3d91' } });
