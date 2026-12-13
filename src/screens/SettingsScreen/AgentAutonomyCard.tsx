import React, {useEffect, useState} from 'react';
import {Alert, View} from 'react-native';
import {Card, SegmentedButtons, Text} from 'react-native-paper';

import {
  getAgentAutonomy,
  setAgentAutonomy,
} from '../../services/agent/AgentPreferences';
import type {
  AgentAutonomy,
} from '../../services/agent/AgentPolicy';

const OPTIONS = [
  {value: 'high', label: 'High'},
  {value: 'medium', label: 'Medium'},
  {value: 'manual', label: 'Manual'},
];

const DESCRIPTIONS: Record<AgentAutonomy, string> = {
  high: 'Agents may research, draft and perform reversible in-app work. External actions still require approval.',
  medium:
    'Agents may read and search independently. State-changing actions pause for your approval.',
  manual: 'Every agent tool action pauses for your approval.',
};

export const AgentAutonomyCard: React.FC = () => {
  const [level, setLevel] = useState<AgentAutonomy>('high');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getAgentAutonomy()
      .then(setLevel)
      .catch(() => undefined);
  }, []);

  const changeLevel = async (next: string) => {
    if (next !== 'high' && next !== 'medium' && next !== 'manual') {
      return;
    }
    const previous = level;
    setLevel(next);
    setSaving(true);
    try {
      await setAgentAutonomy(next);
    } catch {
      setLevel(previous);
      Alert.alert('Agent settings', 'Could not save the autonomy setting.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card elevation={0} style={{marginHorizontal: 16, marginVertical: 8}}>
      <Card.Title
        title="Agent autonomy"
        subtitle="Control when agents can act"
      />
      <Card.Content>
        <SegmentedButtons
          value={level}
          onValueChange={changeLevel}
          buttons={OPTIONS}
        />
        <View style={{marginTop: 12}}>
          <Text variant="bodyMedium">{DESCRIPTIONS[level]}</Text>
          <Text variant="bodySmall" style={{marginTop: 8, opacity: 0.7}}>
            Financial activity, legal agreements, messages, publishing, account
            changes, deletion and credential access always require approval.
          </Text>
        </View>
        {saving ? (
          <Text variant="labelSmall" style={{marginTop: 8}}>
            Saving…
          </Text>
        ) : null}
      </Card.Content>
    </Card>
  );
};
