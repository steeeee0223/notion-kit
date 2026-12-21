import * as React from "react";
import type { ComponentProps } from "react";

import { cn } from "@notion-kit/cn";
import {
  SlingShot,
  type SlingShotProps,
} from "@notion-kit/cool-blocks/sling-shot";
import { Icon } from "@notion-kit/icons";
import { Badge, Button } from "@notion-kit/ui/primitives";

function Stage({
  args,
  children,
  innerClassName = "flex items-start justify-between gap-8 p-12",
  stageClassName = "h-120 w-200",
}: {
  args: SlingShotProps;
  children: (ctx: StageContext) => React.ReactNode;
  innerClassName?: string;
  stageClassName?: string;
}) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const [resetKey, setResetKey] = React.useState(0);
  const [status, setStatus] = React.useState("ready");

  const slingShotProps: SlingShotProps = {
    ...args,
    boundsRef: stageRef,
    resetKey,
    onLaunch: () => setStatus("launched"),
    onGoalHit: ({ goalId }) => setStatus(`hit ${goalId}`),
    onLand: ({ position }) =>
      setStatus(`${Math.round(position.x)}, ${Math.round(position.y)}`),
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <Badge variant="gray" className="font-mono">
          {status}
        </Badge>
        <Button
          size="sm"
          variant="ghost"
          onClick={() => {
            setStatus("ready");
            setResetKey((value) => value + 1);
          }}
        >
          Reset
        </Button>
      </div>

      <div
        ref={stageRef}
        className={cn(
          "relative overflow-hidden rounded-lg border border-borPriTra bg-popBac shadow-lg",
          stageClassName,
        )}
      >
        <div className="absolute inset-0 bg-[linear-gradient(to_right,var(--nk-borPriTra)_1px,transparent_1px),linear-gradient(to_bottom,var(--nk-borPriTra)_1px,transparent_1px)] bg-size-[32px_32px] opacity-25" />

        <div className={cn("relative z-10", innerClassName)}>
          {children({ slingShotProps })}
        </div>
      </div>
    </div>
  );
}

interface StageContext {
  slingShotProps: SlingShotProps;
}

export function DefaultExample() {
  const args = {
    config: {
      power: 7.5,
      gravity: 2200,
      maxPull: 150,
      bounce: 0.28,
      friction: 0.74,
      previewSteps: 12,
      shake: true,
    },
  } satisfies Partial<ComponentProps<typeof SlingShot>>;
  return (
    <Stage args={args}>
      {({ slingShotProps }) => (
        <SlingShot {...slingShotProps}>
          <SlingShot.Arrow />
          <SlingShot.Preview />
          <SlingShot.Power />

          <SlingShot.Item>
            <div className="flex h-24 w-36 flex-col justify-between rounded-lg border border-borPriTra bg-bacEle p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <Icon.Lightning className="size-5 text-bluTexAccPri" />
                <Badge variant="blue">New</Badge>
              </div>
              <div className="text-sm font-medium text-texPri">
                Wrapped card
              </div>
            </div>
          </SlingShot.Item>

          <SlingShot.Goal
            id="card-pig"
            className="absolute top-72 left-68 z-20 flex size-14 items-center justify-center rounded-lg border border-borPriTra bg-bacEle text-xl shadow-lg"
          >
            🐖
          </SlingShot.Goal>

          <SlingShot.Item>
            <div className="flex size-20 items-center justify-center rounded-lg bg-bacSecTra shadow-lg">
              <Icon.ArrowInCircleUpFill className="size-8 text-oraTexAccPri" />
            </div>
          </SlingShot.Item>

          <SlingShot.Goal
            id="goal"
            hitTest={({ goalRect, itemRect }) => {
              const itemCenterX = itemRect.left + itemRect.width / 2;
              const itemCenterY = itemRect.top + itemRect.height / 2;
              const goalCenterX = goalRect.left + goalRect.width / 2;
              const goalCenterY = goalRect.top + goalRect.height / 2;

              return (
                Math.hypot(
                  itemCenterX - goalCenterX,
                  itemCenterY - goalCenterY,
                ) < 42
              );
            }}
            className="absolute top-48 -left-68 z-20"
            render={({ isHit }) => (
              <div
                className={cn(
                  "flex size-16 items-center justify-center rounded-full border border-borPriTra bg-bacEle text-2xl shadow-lg transition",
                  isHit && "scale-110 border-redBorAccPri/60",
                )}
              >
                🎯
              </div>
            )}
          />
        </SlingShot>
      )}
    </Stage>
  );
}

export function SoftLandingExample() {
  const args = {
    config: {
      power: 5.6,
      gravity: 1800,
      maxPull: 120,
      bounce: 0.14,
      friction: 0.64,
      rotation: 0.018,
      previewSteps: 8,
      shakeIntensity: 2.5,
    },
  } satisfies Partial<ComponentProps<typeof SlingShot>>;
  return (
    <Stage args={args}>
      {({ slingShotProps }) => (
        <SlingShot {...slingShotProps}>
          <SlingShot.Arrow />
          <SlingShot.Preview />
          <SlingShot.Power />

          <SlingShot.Item>
            <div className="flex h-24 w-36 flex-col justify-between rounded-lg border border-borPriTra bg-bacEle p-4 shadow-lg">
              <div className="flex items-center justify-between">
                <Icon.Lightning className="size-5 text-bluTexAccPri" />
                <Badge variant="blue">New</Badge>
              </div>
              <div className="text-sm font-medium text-texPri">
                Wrapped card
              </div>
            </div>
          </SlingShot.Item>

          <SlingShot.Goal
            id="card-pig"
            className="absolute top-72 left-68 z-20 flex size-14 items-center justify-center rounded-lg border border-borPriTra bg-bacEle text-xl shadow-lg"
          >
            🐖
          </SlingShot.Goal>
        </SlingShot>
      )}
    </Stage>
  );
}

export function NoGoalExample() {
  const args = {
    config: {
      power: 7.5,
      gravity: 2200,
      maxPull: 150,
      bounce: 0.28,
      friction: 0.74,
      previewSteps: 12,
      shake: true,
    },
  } satisfies Partial<ComponentProps<typeof SlingShot>>;
  return (
    <Stage
      args={args}
      stageClassName="h-100 w-160"
      innerClassName="flex items-center justify-center p-12"
    >
      {({ slingShotProps }) => (
        <SlingShot {...slingShotProps}>
          <SlingShot.Arrow />
          <SlingShot.Preview />
          <SlingShot.Power />

          <SlingShot.Item>
            <div className="flex size-16 items-center justify-center rounded-lg border border-borPriTra bg-bacEle shadow-lg">
              <Icon.ArrowInCircleUpFill className="size-7 text-bluTexAccPri" />
            </div>
          </SlingShot.Item>
        </SlingShot>
      )}
    </Stage>
  );
}
