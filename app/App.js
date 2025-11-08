import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Image } from "expo-image";

const SERVER_URL =
  (typeof process !== "undefined" &&
    process.env &&
    process.env.EXPO_PUBLIC_SERVER_URL) ??
  "http://localhost:4000";

const MODES = [
  { key: "max-age", label: "MAX-AGE", path: "/img/max-age" },
  { key: "no-cache", label: "NO-CACHE", path: "/img/no-cache" },
  { key: "short", label: "SHORT (5s)", path: "/img/short" }
];

function App() {
  const [activeMode, setActiveMode] = useState(MODES[0]);
  const [reloadCount, setReloadCount] = useState(0);
  const [cacheBustEnabled, setCacheBustEnabled] = useState(false);
  const [bustToken, setBustToken] = useState(() => Date.now().toString());
  const [renderKey, setRenderKey] = useState(0);

  const imageUri = useMemo(() => {
    const base = `${SERVER_URL}${activeMode.path}`;
    return cacheBustEnabled ? `${base}?v=${bustToken}` : base;
  }, [activeMode, bustToken, cacheBustEnabled]);

  const handleModeChange = (mode) => {
    setActiveMode(mode);
    setRenderKey((key) => key + 1);
  };

  const handleReload = () => {
    setReloadCount((count) => count + 1);
    const nextToken = Date.now().toString();
    setBustToken(nextToken);
    setRenderKey((key) => key + 1);
  };

  const toggleCacheBust = () => {
    setCacheBustEnabled((enabled) => !enabled);
    setRenderKey((key) => key + 1);
  };

  return (
    <View style={styles.root}>
      <View style={styles.container}>
        <Text style={styles.title}>expo-image Cache-Control repro</Text>
        <Text style={styles.subtitle}>
          Server: {SERVER_URL} • Active: {activeMode.label}
        </Text>
        <View style={styles.buttonRow}>
          {MODES.map((mode) => (
            <Pressable
              key={mode.key}
              style={[
                styles.modeButton,
                mode.key === activeMode.key && styles.modeButtonActive
              ]}
              onPress={() => handleModeChange(mode)}
            >
              <Text
                style={[
                  styles.modeButtonText,
                  mode.key === activeMode.key && styles.modeButtonTextActive
                ]}
              >
                {mode.label}
              </Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.controlsRow}>
          <Pressable style={styles.secondaryButton} onPress={handleReload}>
            <Text style={styles.secondaryButtonText}>Reload image</Text>
          </Pressable>
          <Pressable style={styles.secondaryButton} onPress={toggleCacheBust}>
            <Text style={styles.secondaryButtonText}>
              Cache-bust: {cacheBustEnabled ? "ON" : "OFF"}
            </Text>
          </Pressable>
        </View>
        <Text style={styles.meta}>
          Reloads: {reloadCount} • URI: {imageUri}
        </Text>
        <View style={styles.imageWrapper}>
          <Image
            key={renderKey}
            source={{ uri: imageUri }}
            cachePolicy="memory-disk"
            contentFit="contain"
            style={styles.image}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minHeight: "100vh",
    backgroundColor: "#111"
  },
  container: {
    flex: 1,
    padding: 24,
    gap: 16,
    backgroundColor: "#111"
  },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "600"
  },
  subtitle: {
    color: "#bbb"
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12
  },
  modeButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#444",
    backgroundColor: "#1e1e1e"
  },
  modeButtonActive: {
    borderColor: "#61dafb",
    backgroundColor: "#1b3b4d"
  },
  modeButtonText: {
    color: "#ccc",
    fontWeight: "500"
  },
  modeButtonTextActive: {
    color: "#fff"
  },
  controlsRow: {
    flexDirection: "row",
    gap: 12
  },
  secondaryButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#555",
    backgroundColor: "#222"
  },
  secondaryButtonText: {
    color: "#ddd"
  },
  meta: {
    color: "#999",
    fontSize: 12
  },
  imageWrapper: {
    flex: 1,
    backgroundColor: "#000",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#222",
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center"
  },
  image: {
    width: "100%",
    height: "100%"
  }
});

export default App;






