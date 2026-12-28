// "Are you sure?" during a game: after the learner's move the game is held until it is known
// whether Tai asks, and, if so, until the learner has answered. sure.ts says how often Tai asks,
// src/review/danger.ts about what, looks.ts asks the engine.
//
// The game never waits for long: when there is no verdict in time, when the engine or the rules
// cannot be loaded, or when the switch is turned off, it goes on as it would without Tai.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { turnOf, type TreeNode } from '@/chess';
import { useI18n } from '@/i18n/react';
import type { Verdict } from '@/review/danger';
import type { DangerKind } from '@/review/dangers';
import { useSettings } from '@/storage';
import type { EngineKeeper } from './engineKeeper';
import { sideOf, type CurrentGame } from './game';
import { Looks } from './looks';
import {
  LANDING,
  MAX_QUESTIONS,
  PATIENCE,
  answered,
  isAnswered,
  isSecond,
  mayAsk,
  nextWay,
  type Open,
} from './sure';
import { waysToAsk } from './sureWords';

/** The question about the last move. */
export interface Question extends Open {
  /** The move it is about: a node of the game. */
  id: string;
  /** The reason is shown. */
  isWhy: boolean;
  /** false: it was open already when the page was. */
  isNews: boolean;
}

/** What Tai says when nothing is asked. `at`: the node of the game that it belongs to. */
export type Said =
  | { what: 'advice'; at: string; kind: DangerKind }
  | { what: 'good'; at: string; way: number }
  | { what: 'last'; at: string };

/** How long the word for a good move stands there, in ms. */
const PRAISE = 1800;

/** A second move that costs less than this, in centipawns, is a good one. */
const GOOD = 60;

const pause = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/** The rules, which are loaded only for whoever wants to be asked. */
const loadRules = () => import('@/review/danger');

export function useSure({
  keeper,
  initial,
  isFound,
  live,
  before,
  isOver,
}: {
  keeper: EngineKeeper;
  initial: CurrentGame;
  /** The game was found when the page was opened: its last move may not have been judged yet. */
  isFound: boolean;
  /** Where the game stands, and the node before it. */
  live: TreeNode;
  before: TreeNode | null;
  /** The game has ended, and not only by a stalemate that may still be taken back. */
  isOver: boolean;
}) {
  const { t } = useI18n();
  const [{ asksSure: isOn }] = useSettings();
  const { level, learner } = initial.setup;
  const [asked, setAsked] = useState(initial.asked);
  const [question, setQuestion] = useState<Question | null>(
    initial.open && {
      ...initial.open,
      id: live.id,
      isWhy: before !== null && isSecond(initial.asked, before.fen),
      isNews: false,
    },
  );
  /** The move that the computer may answer: nothing is asked about it. */
  const [released, setReleased] = useState(isFound ? null : live.id);
  const [said, setSaid] = useState<Said | null>(null);

  const { move } = live;
  const place =
    move && before && sideOf(move.color) === learner
      ? { fen: before.fen, uci: move.uci, ply: live.ply }
      : null;

  function settle(back: boolean): void {
    if (question === null || place === null) return;
    setAsked([...asked, answered(place, question.danger, back)]);
    setQuestion(null);
  }

  // The switch may be turned while the game goes on. Off: the question goes, and the computer
  // replies. On: from the learner's next move. (State is set while rendering, so that the game is
  // never drawn, or saved, in between.)
  const [wasOn, setWasOn] = useState(isOn || question !== null);
  if (wasOn !== isOn) {
    setWasOn(isOn);
    setReleased(live.id);
    setSaid(null);
    if (!isOn) settle(false);
  }

  const mayStillAsk = isOn && asked.length < MAX_QUESTIONS;
  const isAsking = isOn && !isOver && question?.id === live.id;
  const isJudging =
    mayStillAsk &&
    !isOver &&
    !isAsking &&
    place !== null &&
    released !== live.id &&
    !isAnswered(asked, place);

  const [looks] = useState(() => new Looks(keeper));
  useEffect(() => (isOn ? () => looks.stop() : undefined), [looks, isOn]);
  useEffect(() => {
    if (isOn) loadRules().catch(() => undefined);
  }, [isOn]);

  // While the learner thinks: what the move will be measured against.
  const isLearnersTurn = !isOver && sideOf(turnOf(live.fen)) === learner;
  const watches = mayStillAsk && isLearnersTurn;
  useEffect(() => {
    if (watches) void looks.at(live.fen);
  }, [looks, watches, live.fen]);

  const lastWords = useRef<string | null>(null);
  // What a verdict finds when it comes.
  const now = useRef({ asked, said });
  useLayoutEffect(() => {
    now.current = { asked, said };
  });

  useEffect(() => {
    if (!isJudging || !move || !place) return;
    let isWanted = true;
    // The time is counted from when the engine can work: the computer has to wait for that too.
    const late = keeper
      .ready()
      .then(() => pause(PATIENCE))
      .then(
        () => null,
        () => null,
      );
    const inTime = <T>(answer: Promise<T>) => Promise.race([answer, late]);

    async function judged(): Promise<Verdict | null> {
      const rules = await inTime(loadRules());
      if (!rules || !move) return null;
      const was = await inTime(looks.at(place!.fen));
      const stalemate = rules.stalemateBy(move, was);
      if (stalemate) return { cost: null, danger: stalemate };
      const is = was && !isMate(live) && (await inTime(looks.at(live.fen)));
      if (!was || !is) return null;
      const look = async (fen: string) => {
        const seen = await looks.at(fen);
        if (!seen) throw new Error('nothing was seen');
        return seen;
      };
      return inTime(rules.judge(move, was, is, level, look));
    }

    const landed = pause(LANDING);
    void judged()
      .catch(() => null)
      .then(async (verdict) => {
        if (!isWanted) return;
        // Whatever the engine is still at is not needed any more.
        looks.stop();
        const { asked, said } = now.current;
        const danger = verdict?.danger;
        if (danger && mayAsk(asked, place, danger)) {
          await landed;
          if (!isWanted) return;
          const ways = waysToAsk(t, danger);
          const way = nextWay(ways, asked.length, lastWords.current);
          lastWords.current = ways[way];
          setSaid(null);
          setQuestion({
            id: live.id,
            danger,
            way,
            isWhy: isSecond(asked, place.fen),
            isNews: true,
          });
          return;
        }
        setReleased(live.id);
        const isSecondTry = said?.what === 'advice' && said.at === live.parentId;
        const cost = verdict?.cost ?? null;
        const isGood = isSecondTry && cost !== null && cost < GOOD;
        setSaid(isGood ? { what: 'good', at: live.id, way: asked.length } : null);
      });
    return () => {
      isWanted = false;
      // The position before it may be needed again.
      looks.stop(live.fen);
    };
    // `live.id` stands for the game as it is: nothing else that is read here changes meanwhile.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keeper, looks, isJudging, live.id]);

  useEffect(() => {
    if (said?.what !== 'good') return;
    const timer = window.setTimeout(() => setSaid(null), PRAISE);
    return () => window.clearTimeout(timer);
  }, [said]);

  /** The learner has answered: the move stands, or it goes back. */
  function answer(back: boolean): void {
    if (!isAsking || question === null) return;
    settle(back);
    if (back && live.parentId !== null) {
      setSaid({ what: 'advice', at: live.parentId, kind: question.danger.kind });
    } else {
      setSaid(asked.length + 1 === MAX_QUESTIONS ? { what: 'last', at: live.id } : null);
    }
  }

  return {
    isOn,
    asked,
    /** The computer waits, and a stalemate is not the end yet. */
    isHeld: isAsking || isJudging,
    question: isAsking ? question : null,
    said: isOver || isAsking ? null : stillSaid(said, live, isJudging),
    answer,
    toggleWhy: () => setQuestion(question && { ...question, isWhy: !question.isWhy }),
    /** Tai says nothing more: something else is on the board. */
    hush: () => setSaid(null),
    /** To be called with a move of the learner, before it is judged. */
    moved(id: string): void {
      if (said?.what === 'advice' && asked.length >= MAX_QUESTIONS)
        setSaid({ what: 'last', at: id });
    },
  };
}

/** What Tai has said stays as long as it is of use, and is gone when the game has left it behind. */
function stillSaid(said: Said | null, live: TreeNode, isJudging: boolean): Said | null {
  if (!said) return null;
  // The advice until the next move has been judged. The rest over the reply of the computer as well,
  // which comes before it can be read.
  const isNext = said.at === live.parentId && (said.what !== 'advice' || isJudging);
  return said.at === live.id || isNext ? said : null;
}

const isMate = ({ move }: TreeNode) => move?.isCheckmate === true;
