import React, {useState} from 'react';
import {Button, Card, Text, TextInput} from 'react-native-paper';

const model = '@cf/zai-org/glm-4.7-flash';
const hostPattern = /^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev\/?$/i;

export const HubCard = () => {
  const [host, setHost] = useState('');
  const [token, setToken] = useState('');
  const [brief, setBrief] = useState('');
  const [output, setOutput] = useState('');
  const [busy, setBusy] = useState(false);

  const run = async (mode: 'status' | 'draft' | 'review') => {
    const origin = host.trim().replace(/\/$/, '');
    if (!hostPattern.test(origin) || token.trim().length < 24) {
      setOutput('Check the HTTPS Worker URL and mobile token.');
      return;
    }
    const status = mode === 'status';
    const instruction =
      mode === 'review'
        ? 'Evaluate this job for fit, risks and effort. Do not apply.'
        : 'Draft an original social post. Flag unverified claims. Do not publish.';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);
    setBusy(true);
    setOutput('');
    try {
      const path = status ? '/api/mobile/status' : '/api/mobile/chat';
      const response = await fetch(origin + path, {
        method: status ? 'GET' : 'POST',
        signal: controller.signal,
        headers: {
          Authorization: 'Bearer ' + token.trim(),
          'Content-Type': 'application/json',
        },
        body: status
          ? undefined
          : JSON.stringify({
              model,
              messages: [
                {role: 'user', content: instruction + '\n' + brief.trim()},
              ],
            }),
      });
      if (!response.ok) {
        setOutput(
          status && response.status === 503
            ? 'Database unavailable. AI drafts can still work.'
            : 'Hub request failed (HTTP ' + response.status + ').',
        );
        return;
      }
      const data = await response.json();
      if (status) {
        const {agents, opportunities, tasks, pendingApprovals} = data.counts;
        setOutput(
          `Agent profiles: ${agents} · Opportunities: ${opportunities}\n` +
            `Tasks: ${tasks} · Pending approvals: ${pendingApprovals}`,
        );
      } else {
        setOutput(data.answer || 'No draft returned.');
      }
    } catch {
      setOutput('Hub unavailable. Check your connection and Worker URL.');
    } finally {
      clearTimeout(timer);
      setBusy(false);
    }
  };

  const disabled = busy || !brief.trim();
  return (
    <Card>
      <Card.Title title="Agent Income Hub" />
      <Card.Content>
        <Text>
          Use your own Worker only. Draft and review send the text below to
          Cloudflare. Local chats stay on device.
        </Text>
        <TextInput
          label="https://worker.account.workers.dev"
          value={host}
          editable={!busy}
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={value => {
            setHost(value);
            setToken('');
            setOutput('');
          }}
        />
        <TextInput
          label="MOBILE_TOKEN"
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          editable={!busy}
          value={token}
          onChangeText={setToken}
        />
        <Button disabled={busy} onPress={() => run('status')}>
          Check task counts
        </Button>
        <TextInput
          label="Job listing or content brief"
          multiline
          editable={!busy}
          maxLength={5800}
          value={brief}
          onChangeText={setBrief}
        />
        <Button disabled={disabled} onPress={() => run('review')}>
          Review job
        </Button>
        <Button disabled={disabled} onPress={() => run('draft')}>
          Draft post
        </Button>
        <Text selectable>{busy ? 'Connecting…' : output}</Text>
        <Button
          disabled={busy}
          onPress={() => {
            setToken('');
            setBrief('');
            setOutput('');
          }}>
          Clear session
        </Button>
      </Card.Content>
    </Card>
  );
};
