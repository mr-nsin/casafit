// Delete account (m3-deleteacct): a dialog over a scrim. The server deletes first; only when it
// confirms do we wipe this phone. Offline or on failure nothing is touched and the user can retry.
//
// The dialog is laid out here rather than through the kit ConfirmDialog so the consequence can
// lead in ink, the two things that are kept can sit in their own card, and the delete button can
// stand apart from the safe choices. Same title, words, buttons and scrim as before.

import { useState } from 'react';
import { Modal, ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../app/types';
import { DestructiveButton, FilledButton, Icon, Text, TonalButton, Touchable, curve, elevation, fixed, radius, space, useTokens } from '../../ui';
import { deleteMyAccount, failureMessage, useClearQueryCache } from './account';
import { useBusy, useDataExport } from './hooks';

type Nav = NativeStackNavigationProp<RootStackParamList>;

/** What goes. Leads the dialog. */
const REMOVES =
  'This removes your plan, food log, step history, session logs and free-check balance from CasaFit, on this phone and on our servers. It cannot be undone.';
/** What does not go, and what to do first. */
const KEEPS = [
  'We keep a scrambled code of your email for 180 days so deleting does not reset free checks.',
  'Your store subscription is not cancelled: do that in the Play Store or App Store. You can export your data first.',
];

export function DeleteAccountScreen() {
  const t = useTokens();
  const nav = useNavigation<Nav>();
  const clearCache = useClearQueryCache();
  const [busy, run] = useBusy();
  const [failure, setFailure] = useState<string | null>(null);
  const exporter = useDataExport();

  const keep = () => (nav.canGoBack() ? nav.goBack() : nav.navigate('Main'));

  const remove = () =>
    run(async () => {
      setFailure(null);
      const r = await deleteMyAccount();
      if (!r.ok) {
        setFailure(failureMessage('delete', r.reason));
        return;
      }
      clearCache();
      nav.reset({ index: 0, routes: [{ name: 'Welcome' }] });
    });

  const exportNote = exporter.message ?? (exporter.done ? 'Your export is ready to save.' : null);

  return (
    <View style={{ flex: 1 }}>
      <Modal visible transparent animationType="none" onRequestClose={busy ? undefined : keep}>
        <View style={{ flex: 1, justifyContent: 'center', padding: space.xxl }}>
          <Touchable
            label="Dismiss"
            spring={false}
            onPress={busy ? undefined : keep}
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: fixed.scrim }}
          />
          <View style={{ maxHeight: '100%', backgroundColor: t.c2, borderRadius: radius.xxl, ...curve, ...elevation.card }}>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: space.xl, gap: space.l }}>
              <Icon name="delete_forever" size={32} color="er" style={{ alignSelf: 'center' }} />
              <Text variant="headline" accessibilityRole="header" style={{ textAlign: 'center' }}>
                Delete your account?
              </Text>

              {busy ? (
                <Text color="osv">Deleting your account. This takes a moment.</Text>
              ) : failure ? (
                <Text>{failure}</Text>
              ) : (
                <>
                  {exportNote ? <Text>{exportNote}</Text> : null}
                  <Text>{REMOVES}</Text>
                  <View style={{ backgroundColor: t.c3, borderRadius: radius.xl, ...curve, paddingHorizontal: space.l }}>
                    {KEEPS.map((line, i) => (
                      <Text
                        key={line}
                        variant="bodySmall"
                        color="osv"
                        style={{ paddingVertical: space.m, borderTopWidth: i > 0 ? 1 : 0, borderTopColor: t.olv }}
                      >
                        {line}
                      </Text>
                    ))}
                  </View>
                </>
              )}

              {busy ? null : (
                <View style={{ gap: space.m }}>
                  <FilledButton label="Keep my account" onPress={keep} height={48} />
                  {failure ? null : (
                    <TonalButton
                      label={exporter.busy ? 'Getting your data...' : 'Export my data first'}
                      leadingIcon="download"
                      onPress={() => void (exporter.busy ? undefined : exporter.start())}
                      height={48}
                    />
                  )}
                  {/* The one action that cannot be undone: last, below a rule, in the error colour. */}
                  <View style={{ borderTopWidth: 1, borderTopColor: t.olv, paddingTop: space.l, marginTop: space.xs }}>
                    <DestructiveButton label={failure ? 'Try again' : 'Delete everything'} onPress={() => void remove()} height={48} />
                  </View>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}
