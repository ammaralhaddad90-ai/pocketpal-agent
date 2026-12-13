import React from 'react';
import {Alert, Platform, View} from 'react-native';
import {Button, Card, Text} from 'react-native-paper';

import {modelStore} from '../../store';

const applyLowMemoryProfile = () => {
  // Conservative CPU-only settings for older 4 GB Android devices.
  // The active model must be reloaded before these settings take effect.
  modelStore.setDevices(['CPU']);
  modelStore.setNGPULayers(0);
  modelStore.setFlashAttnType('off');
  modelStore.setNContext(1024);
  modelStore.setNBatch(128);
  modelStore.setNUBatch(128);
  modelStore.setNThreads(3);
  modelStore.setSpeculativeEnabled(false);
};

export const DeviceOptimizationCard: React.FC = () => {
  if (Platform.OS !== 'android') {
    return null;
  }

  const confirmApply = () => {
    Alert.alert(
      'Low-memory profile',
      'Apply CPU-only settings for older Android devices with around 4 GB RAM? The active model must be reloaded. This profile favors stability over speed and long context.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Apply profile',
          onPress: applyLowMemoryProfile,
        },
      ],
    );
  };

  return (
    <Card
      elevation={0}
      style={{marginHorizontal: 16, marginVertical: 8}}
      testID="device-optimization-card">
      <Card.Title
        title="Android low-memory profile"
        subtitle="Designed for devices such as Huawei Y8s (around 4 GB RAM)"
      />
      <Card.Content>
        <Text variant="bodyMedium">
          Applies CPU-only inference, 1,024 context tokens, 128 batch and
          physical batch sizes, three CPU threads, and disables speculative
          decoding. Choose a small quantized model; this profile cannot make
          oversized models fit in memory.
        </Text>
        <View style={{marginTop: 12}}>
          <Button mode="contained" onPress={confirmApply}>
            Apply low-memory profile
          </Button>
        </View>
        <Text variant="labelSmall" style={{marginTop: 8, opacity: 0.7}}>
          Model reload required. You can change these settings later in Model
          Initialization Settings.
        </Text>
      </Card.Content>
    </Card>
  );
};
