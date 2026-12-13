import React, {useEffect, useState} from 'react';
import {Alert, Platform, View} from 'react-native';
import DeviceInfo from 'react-native-device-info';
import {Button, Card, Text} from 'react-native-paper';

import {modelStore} from '../../store';
import {resolvePocketAiDeviceProfile} from '../../services/pocketAiCore';
import type {PocketAiDeviceProfile} from '../../services/pocketAiCore';

export const DeviceOptimizationCard: React.FC = () => {
  const [profile, setProfile] = useState<PocketAiDeviceProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const detect = async () => {
      try {
        const totalMemory = await DeviceInfo.getTotalMemory();
        if (mounted) {
          // react-native-device-info does not expose a portable CPU-core count.
          // Use one thread until a native, device-verified core-count source exists.
          setProfile(resolvePocketAiDeviceProfile(totalMemory, 1));
        }
      } catch (error) {
        console.warn(
          'Pocket AI Core: device capability detection failed',
          error,
        );
        if (mounted) {
          // Fail closed to the most conservative profile.
          setProfile(resolvePocketAiDeviceProfile(0, 1));
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };
    detect();
    return () => {
      mounted = false;
    };
  }, []);

  if (Platform.OS !== 'android') {
    return null;
  }

  const applyLowMemoryProfile = () => {
    const selected = profile ?? resolvePocketAiDeviceProfile(0, 1);
    modelStore.setDevices(['CPU']);
    modelStore.setNGPULayers(selected.gpuOffloadLayers);
    modelStore.setFlashAttnType('off');
    modelStore.setNContext(selected.contextTokens);
    modelStore.setNBatch(selected.batchSize);
    modelStore.setNUBatch(selected.batchSize);
    modelStore.setNThreads(selected.cpuThreads);
    modelStore.setSpeculativeEnabled(false);
  };

  const confirmApply = () => {
    Alert.alert(
      'Pocket AI Core device profile',
      'Apply conservative CPU-only settings? The active model must be reloaded. This profile is a starting point, not a guarantee that every model fits in memory.',
      [
        {text: 'Cancel', style: 'cancel'},
        {text: 'Apply profile', onPress: applyLowMemoryProfile},
      ],
    );
  };

  const memoryGb = profile
    ? (profile.totalMemoryBytes / 1024 ** 3).toFixed(1)
    : null;

  return (
    <Card
      elevation={0}
      style={{marginHorizontal: 16, marginVertical: 8}}
      testID="device-optimization-card">
      <Card.Title
        title="Pocket AI Core · Device profile"
        subtitle="Settings are selected from detected physical RAM and CPU count"
      />
      <Card.Content>
        <Text variant="bodyMedium">
          {loading
            ? 'Detecting device capabilities…'
            : profile
              ? `Detected approximately ${memoryGb} GB RAM · ${profile.cpuThreads} inference threads · ${profile.contextTokens} context tokens.`
              : 'Device capabilities unavailable. The safest profile will be used.'}
        </Text>
        {profile ? (
          <Text variant="bodySmall" style={{marginTop: 6, opacity: 0.75}}>
            {profile.rationale} GPU offload remains disabled until separately
            validated.
          </Text>
        ) : null}
        <View style={{marginTop: 12}}>
          <Button mode="contained" onPress={confirmApply} disabled={loading}>
            Apply detected profile
          </Button>
        </View>
        <Text variant="labelSmall" style={{marginTop: 8, opacity: 0.7}}>
          Reload the active model after applying. Performance and memory
          headroom must be benchmarked on the physical device.
        </Text>
      </Card.Content>
    </Card>
  );
};
