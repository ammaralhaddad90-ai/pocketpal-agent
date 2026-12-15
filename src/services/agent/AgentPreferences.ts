import AsyncStorage from '@react-native-async-storage/async-storage';

import type {AgentAutonomy} from './AgentPolicy';

const STORAGE_KEY = '@pocketpal/agent-autonomy';
const VALID_LEVELS: AgentAutonomy[] = ['high', 'medium', 'manual'];

export async function getAgentAutonomy(): Promise<AgentAutonomy> {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return VALID_LEVELS.includes(stored as AgentAutonomy)
      ? (stored as AgentAutonomy)
      : 'high';
  } catch {
    return 'high';
  }
}

export async function setAgentAutonomy(value: AgentAutonomy): Promise<void> {
  if (!VALID_LEVELS.includes(value)) {
    throw new Error('Unsupported agent autonomy level');
  }
  await AsyncStorage.setItem(STORAGE_KEY, value);
}
