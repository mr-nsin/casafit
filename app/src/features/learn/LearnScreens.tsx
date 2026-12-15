// Learn hub (m3-learn, m3-concepts, m3-learnform), myth detail (m3-myth) and concept detail
// (m3-concept). All content is bundled and works offline. Every card shows its review status
// as it really is.

import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import type { RootStackParamList } from '../../app/types';
import { loadContent, type Concept, type Content, type Myth } from '../../content';
import {
  Badge,
  BottomNav,
  Card,
  EmptyState,
  ExerciseVisual,
  FilledButton,
  Icon,
  ListRow,
  SectionLabel,
  Tabs,
  Text,
  TextButton,
  TopBar,
  Touchable,
  VerdictChip,
  curve,
  elevation,
  radius,
  space,
  useTokens,
  type TabKey,
} from '../../ui';
import { chipVerdict, ctaTarget, nextOf, reviewInfo, sortedConcepts, sortedMyths, type ReviewInfo } from './model';
import { Page } from './Page';

type Nav = NativeStackNavigationProp<RootStackParamList>;
type HubTab = 'myths' | 'concepts' | 'form';

const TAB_TARGET = { workout: 'Workout', nutrition: 'Nutrition', progress: 'Progress' } as const;
/** Article headline: Fraunces, a step above the card headline. */
const ARTICLE_TITLE = { fontSize: 30, lineHeight: 36 } as const;
/** Opening paragraph of a read: a little larger than the body that follows. */
const LEDE = { fontSize: 18, lineHeight: 28 } as const;

let contentOverride: Content | null = null;
/** Tests can inject a content object. The app uses the bundled packs. */
export const configureLearnContent = (c: Content | null) => {
  contentOverride = c;
};
const useLearnContent = (): Content => useMemo(() => contentOverride ?? loadContent(), []);

/** Sources and review status, set apart like the foot of an article. */
function ReviewNote({ info }: { info: ReviewInfo }) {
  const t = useTokens();
  return (
    <View style={{ gap: space.xs, borderTopWidth: 1, borderTopColor: t.olv, paddingTop: space.l }} testID="review-note">
      {info.sources.map((s) => (
        <Text key={s} variant="bodySmall" color="osv">
          {s}
        </Text>
      ))}
      <Text variant="bodySmall" color="osv">
        {info.line}
      </Text>
    </View>
  );
}

function Hub({ initial }: { initial: HubTab }) {
  const nav = useNavigation<Nav>();
  const content = useLearnContent();
  const [tab, setTab] = useState<HubTab>(initial);
  const t = useTokens();
  const myths = sortedMyths(content.myths);
  const concepts = sortedConcepts(content.concepts);
  const formTips = content.exercises
    .filter((e) => e.formCheckable)
    .map((e) => ({ id: e.id, name: content.t(e.nameKey), cue: content.formCues(e.id)[0]?.text }))
    .filter((e): e is { id: string; name: string; cue: string } => !!e.cue);

  return (
    <View style={{ flex: 1 }}>
      <Page top={<TopBar title="Learn" onLeading={() => nav.goBack()} />}>
        <Text color="osv">Short facts to help you train with less confusion.</Text>
        <Tabs
          items={[
            { value: 'myths', label: 'Myths' },
            { value: 'concepts', label: 'Concepts' },
            { value: 'form', label: 'Form tips' },
          ]}
          selected={tab}
          onSelect={setTab}
        />
        {/* One card style; the first myth is the lead story, the rest follow quietly. */}
        {tab === 'myths' ? myths.map((m, i) => <MythCard key={m.id} myth={m} lead={i === 0} content={content} />) : null}
        {tab === 'concepts' ? (
          <>
            <Text color="osv">Short reads, 60 to 90 seconds each. They work offline.</Text>
            <View style={{ backgroundColor: t.c3, borderRadius: radius.xl, ...curve, paddingVertical: space.xs }}>
              {concepts.map((c, i) => (
                <View key={c.id} style={{ borderTopWidth: i === 0 ? 0 : 1, borderTopColor: t.olv }}>
                  <ListRow
                    icon={c.icon}
                    title={content.t(c.titleKey)}
                    subtitle={`${c.readMinutes} min read${c.startHere ? ' . start here' : ''}`}
                    minHeight={72}
                    onPress={() => nav.navigate('Concepts', { conceptId: c.id })}
                  />
                </View>
              ))}
            </View>
          </>
        ) : null}
        {tab === 'form' ? (
          <>
            <Text color="osv">One cue per move. Read it before you start, then trust your body.</Text>
            {formTips.length === 0 ? <EmptyState icon="accessibility_new" title="No form tips yet" body="They will appear here." /> : null}
            {formTips.map((f) => (
              <Card key={f.id} tone="c3">
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.l }} accessible accessibilityLabel={`${f.name}. ${f.cue}`}>
                  <ExerciseVisual exerciseId={f.id} size="card" />
                  <View style={{ flex: 1, gap: space.xs }}>
                    <Text variant="title">{f.name}</Text>
                    <Text variant="bodySmall" color="osv">
                      {f.cue}
                    </Text>
                  </View>
                </View>
              </Card>
            ))}
          </>
        ) : null}
      </Page>
      <BottomNav current={null} onSelect={(k: TabKey) => nav.navigate('Main', { screen: TAB_TARGET[k] })} />
    </View>
  );
}

function MythCard({ myth, lead, content }: { myth: Myth; lead: boolean; content: Content }) {
  const nav = useNavigation<Nav>();
  const t = useTokens();
  const fg = lead ? 'opc' : 'on';
  const info = reviewInfo(myth);
  const verdict = content.t(`learn.verdict.${myth.verdict}`);
  return (
    <Touchable
      label={`Myth: ${content.t(myth.titleKey)}. ${verdict}.`}
      onPress={() => nav.navigate('Myth', { mythId: myth.id })}
      spring={false}
      style={[
        { backgroundColor: lead ? t.pc : t.c3, borderRadius: lead ? radius.xxl : radius.xl, ...curve, padding: lead ? space.xl : space.l, gap: space.s, minHeight: 64 },
        lead ? elevation.card : null,
      ]}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.s }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs, backgroundColor: t.el, borderRadius: radius.round, paddingHorizontal: space.m, paddingVertical: space.xs }}>
          <Icon name={myth.verdict === 'true' ? 'check' : myth.verdict === 'false' ? 'close' : 'remove'} size={16} color="on" />
          <Text variant="labelStrong">{`Myth . ${verdict}`}</Text>
        </View>
        <View style={{ flex: 1 }} />
        <Icon name="chevron_right" size={20} color={lead ? 'opc' : 'osv'} />
      </View>
      <Text variant="headline" color={fg} style={lead ? undefined : { fontSize: 20, lineHeight: 26 }}>
        {content.t(myth.titleKey)}
      </Text>
      <View style={{ gap: 2 }}>
        <Text variant="labelStrong" color={lead ? 'opc' : 'osv'}>
          What is true
        </Text>
        <Text variant={lead ? 'body' : 'bodySmall'} color={fg} numberOfLines={3}>
          {content.t(myth.trueKey)}
        </Text>
      </View>
      {info.reviewed ? null : <Badge label="Review pending" tone="el" />}
    </Touchable>
  );
}

export function LearnScreen() {
  return <Hub initial="myths" />;
}

export function MythScreen({ route }: { route?: { params?: { mythId?: string } } }) {
  const nav = useNavigation<Nav>();
  const content = useLearnContent();
  const t = useTokens();
  const list = sortedMyths(content.myths);
  const myth = list.find((m) => m.id === route?.params?.mythId) ?? null;

  if (!myth) {
    return (
      <Page top={<TopBar title="Myth" onLeading={() => nav.goBack()} />}>
        <EmptyState icon="search_off" title="We could not find that myth" body="Head back to Learn to see them all." />
        <TextButton label="Back to Learn" onPress={() => nav.replace('Learn')} />
      </Page>
    );
  }
  const info = reviewInfo(myth);
  const next = nextOf(list, myth.id);
  const target = ctaTarget(myth.cta);
  return (
    <Page
      top={<TopBar title="Myth" onLeading={() => nav.goBack()} />}
      footer={
        next ? (
          <FilledButton label="Next myth" onPress={() => nav.replace('Myth', { mythId: next.id })} />
        ) : (
          <FilledButton label="Back to Learn" onPress={() => nav.replace('Learn')} />
        )
      }
    >
      <View style={{ gap: space.m }}>
        <VerdictChip verdict={chipVerdict(myth.verdict)} />
        <Text variant="headline" accessibilityRole="header" style={ARTICLE_TITLE}>
          {content.t(myth.titleKey)}
        </Text>
      </View>
      {/* The answer is the one raised card; the evidence reads as running text beside a rule. */}
      <Card tone="pc" radiusSize={radius.xxl} style={elevation.card}>
        <View style={{ gap: space.s }}>
          <Text variant="title" color="opc">
            What is true
          </Text>
          <Text color="opc" style={LEDE}>
            {content.t(myth.trueKey)}
          </Text>
        </View>
      </Card>
      <View style={{ flexDirection: 'row', gap: space.l }}>
        <View style={{ width: 3, borderRadius: radius.round, backgroundColor: t.p }} />
        <View style={{ flex: 1, gap: space.s }}>
          <Icon name="science" size={20} color="p" />
          <Text>
            <Text variant="title">What the research found. </Text>
            {content.t(myth.evidenceKey)}
          </Text>
        </View>
      </View>
      <SectionLabel title="What to do in CasaFit" />
      <ListRow
        icon="accessibility_new"
        title={content.t(myth.cta.labelKey)}
        tone="c3"
        // The target comes from bundled content, so the name is checked by a test, not by the types.
        onPress={() => (nav.navigate as (name: string, params?: unknown) => void)(target.name, target.params)}
      />
      <ReviewNote info={info} />
    </Page>
  );
}

/** The Concepts route: the hub on its Concepts tab, or one concept when `conceptId` is set. */
export function ConceptsScreen({ route }: { route?: { params?: { conceptId?: string } } }) {
  const id = route?.params?.conceptId;
  return id ? <ConceptDetail conceptId={id} /> : <Hub initial="concepts" />;
}

function ConceptDetail({ conceptId }: { conceptId: string }) {
  const nav = useNavigation<Nav>();
  const content = useLearnContent();
  const list = sortedConcepts(content.concepts);
  const concept: Concept | undefined = list.find((c) => c.id === conceptId);
  if (!concept) {
    return (
      <Page top={<TopBar title="Concept" onLeading={() => nav.goBack()} />}>
        <EmptyState icon="search_off" title="We could not find that read" body="Head back to Concepts to see them all." />
        <TextButton label="Back to concepts" onPress={() => nav.replace('Concepts')} />
      </Page>
    );
  }
  const info = reviewInfo(concept);
  const next = nextOf(list, concept.id);
  return (
    <Page
      top={<TopBar title="Concept" onLeading={() => nav.goBack()} />}
      footer={
        <>
          {next ? <FilledButton label="Next concept" onPress={() => nav.replace('Concepts', { conceptId: next.id })} /> : null}
          <TextButton label="Back to concepts" onPress={() => nav.replace('Concepts')} />
        </>
      }
    >
      <View style={{ gap: space.m }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: space.xs }}>
          <Icon name="schedule" size={18} color="osv" />
          <Text variant="bodySmall" color="osv" tabular>{`${concept.readMinutes} min read . works offline`}</Text>
        </View>
        <Text variant="headline" accessibilityRole="header" style={ARTICLE_TITLE}>
          {content.t(concept.titleKey)}
        </Text>
      </View>
      {concept.bodyKeys.map((k, i) => (
        <Text key={k} style={i === 0 ? LEDE : undefined}>
          {content.t(k)}
        </Text>
      ))}
      <Card tone="pc" radiusSize={radius.xxl}>
        <View style={{ gap: space.s }}>
          <Icon name="lightbulb" color="opc" />
          <Text color="opc">
            <Text variant="title" color="opc">
              Key point.{' '}
            </Text>
            {content.t(concept.takeawayKey)}
          </Text>
        </View>
      </Card>
      <ReviewNote info={info} />
    </Page>
  );
}
