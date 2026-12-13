"use client";

import * as Select from "@radix-ui/react-select";
import {
  AudioLines,
  BookOpen,
  Box,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Cpu,
  Headphones,
  Monitor,
  MousePointer2,
  NotebookPen,
  Orbit,
  Router,
  Smartphone,
  TabletSmartphone,
  ToyBrick,
} from "lucide-react";
import { exhibits, type Item, items } from "./catalog";

const symbols = {
  computer: Monitor,
  arm: ToyBrick,
  audio: AudioLines,
  books: BookOpen,
  buddy: Smartphone,
  mempool: Orbit,
  phones: Headphones,
  mobile: TabletSmartphone,
  notes: NotebookPen,
  camera: Camera,
  mouse: MousePointer2,
  router: Router,
  tower: Cpu,
} satisfies Record<Item, typeof Box>;

type Props = {
  value: Item | null;
  onChoose: (item: Item) => void;
  onReset?: () => void;
  compact?: boolean;
};

export function ProjectPicker({ value, onChoose, onReset, compact }: Props) {
  const Icon = value ? symbols[value] : Box;
  return (
    <Select.Root
      value={value ?? "studio"}
      onValueChange={(key) => {
        if (key === "studio") onReset?.();
        else if (items.includes(key as Item)) onChoose(key as Item);
      }}
    >
      <Select.Trigger
        className={compact ? "picker" : "project-select"}
        aria-label={
          compact ? "Find a project in the studio" : "Explore projects"
        }
      >
        {!compact && (
          <span className="project-glyph">
            <Icon size={21} />
          </span>
        )}
        <span>
          {compact || !value
            ? `${items.length} projects`
            : exhibits[value].title}
        </span>
        <Select.Icon asChild>
          <ChevronDown size={17} />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          className="project-menu"
          position="popper"
          align={compact ? "center" : "start"}
          sideOffset={8}
          collisionPadding={12}
          avoidCollisions
        >
          <Select.ScrollUpButton className="menu-scroll">
            <ChevronUp size={16} />
          </Select.ScrollUpButton>
          <Select.Viewport className="project-options">
            {onReset && (
              <Select.Item value="studio" className="project-option">
                <span className="project-glyph">
                  <Box size={17} />
                </span>
                <Select.ItemText>Whole studio</Select.ItemText>
                <Select.ItemIndicator>
                  <Check size={16} />
                </Select.ItemIndicator>
              </Select.Item>
            )}
            {items.map((key) => {
              const { title, object } = exhibits[key];
              const ObjectIcon = symbols[key];
              return (
                <Select.Item
                  key={key}
                  value={key}
                  textValue={title}
                  className="project-option"
                >
                  <span className="project-glyph">
                    <ObjectIcon size={17} />
                  </span>
                  <span>
                    <Select.ItemText>{title}</Select.ItemText>
                    <small>{object}</small>
                  </span>
                  <Select.ItemIndicator>
                    <Check size={17} />
                  </Select.ItemIndicator>
                </Select.Item>
              );
            })}
          </Select.Viewport>
          <Select.ScrollDownButton className="menu-scroll">
            <ChevronDown size={16} />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
