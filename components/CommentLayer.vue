<script setup lang="ts">
import { useNav } from "@slidev/client";
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";

type Comment = {
  id: string;
  slide: number;
  clicks: number;
  x: number;
  y: number;
  element: string;
  text: string;
  note: string;
};

type Draft = Omit<Comment, "id" | "note">;

const { currentSlideNo, clicks } = useNav();

const root = ref<HTMLElement>();
const input = ref<HTMLTextAreaElement>();
const comments = ref<Comment[]>([]);
const draft = ref<Draft | null>(null);
const note = ref("");
const openId = ref<string | null>(null);

const here = computed(() => comments.value.filter((c) => c.slide === currentSlideNo.value));

async function call(init?: RequestInit, query = "") {
  const response = await fetch(`/__comments${query}`, init);
  comments.value = await response.json();
}

const refresh = () => call();

function close() {
  input.value?.blur();
  draft.value = null;
  note.value = "";
}

async function save() {
  const text = note.value.trim();
  const pending = draft.value;
  close();
  if (pending && text) await call({ method: "POST", body: JSON.stringify({ ...pending, note: text }) });
}

function toggle(event: MouseEvent, id: string) {
  (event.currentTarget as HTMLElement).blur();
  openId.value = openId.value === id ? null : id;
}

async function remove(event: MouseEvent, id: string) {
  (event.currentTarget as HTMLElement).blur();
  openId.value = null;
  await call({ method: "DELETE" }, `?id=${id}`);
}

function describe(el: Element) {
  const classes = [...el.classList].filter((c) => !c.startsWith("slidev-") && !c.startsWith("data-v-"));
  return [el.tagName.toLowerCase(), ...classes].join(".");
}

function textNear(el: Element) {
  let node: Element | null = el;
  for (let depth = 0; node && depth < 4; depth++, node = node.parentElement) {
    const text = (node.textContent ?? "").replace(/\s+/g, " ").trim();
    if (text) return text.slice(0, 160);
  }
  return "";
}

function onClick(event: MouseEvent) {
  if (!event.altKey || !root.value) return;
  const box = root.value.getBoundingClientRect();
  const x = (event.clientX - box.left) / box.width;
  const y = (event.clientY - box.top) / box.height;
  if (x < 0 || x > 1 || y < 0 || y > 1) return;
  event.preventDefault();
  event.stopPropagation();
  const target = event.target as Element;
  openId.value = null;
  draft.value = {
    slide: currentSlideNo.value,
    clicks: clicks.value,
    x,
    y,
    element: describe(target),
    text: textNear(target),
  };
  nextTick(() => input.value?.focus());
}

function onKey(event: KeyboardEvent) {
  event.stopPropagation();
  if (event.key === "Escape") close();
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    save();
  }
}

const at = (c: { x: number; y: number }) => ({ left: `${c.x * 100}%`, top: `${c.y * 100}%` });

watch(currentSlideNo, () => {
  draft.value = null;
  openId.value = null;
});

onMounted(() => {
  refresh();
  document.addEventListener("click", onClick, true);
  window.addEventListener("focus", refresh);
});

onUnmounted(() => {
  document.removeEventListener("click", onClick, true);
  window.removeEventListener("focus", refresh);
});
</script>

<template>
  <div ref="root" class="comments">
    <div v-for="(c, i) in here" :key="c.id" class="pin" :style="at(c)">
      <button class="dot" :class="{ other: c.clicks !== clicks }" @click="toggle($event, c.id)">
        {{ i + 1 }}
      </button>
      <div v-if="openId === c.id" class="card">
        <div class="meta">click {{ c.clicks }}</div>
        <div class="note">{{ c.note }}</div>
        <button class="delete" @click="remove($event, c.id)">Delete</button>
      </div>
    </div>

    <div v-if="draft" class="pin" :style="at(draft)">
      <span class="dot new">+</span>
      <div class="card">
        <div class="meta">slide {{ draft.slide }} · click {{ draft.clicks }} · {{ draft.element }}</div>
        <textarea ref="input" v-model="note" rows="3" placeholder="Enter to save · Shift+Enter for a new line · Esc to cancel" @keydown="onKey" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.comments {
  position: absolute;
  inset: 0;
  z-index: 100;
  pointer-events: none;
  font-family: var(--font-body);
}

.pin {
  position: absolute;
  pointer-events: auto;
}

.dot {
  position: absolute;
  translate: -50% -50%;
  width: 40px;
  height: 40px;
  border: 3px solid #fff;
  border-radius: 50%;
  background: #ffcc33;
  color: #1a1400;
  font-size: 20px;
  font-weight: 700;
  line-height: 34px;
  text-align: center;
  cursor: pointer;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.5);
}

.dot.other {
  opacity: 0.4;
}

.card {
  position: absolute;
  top: 28px;
  left: -20px;
  width: 520px;
  padding: 16px 18px;
  border-radius: 14px;
  background: #fff8e0;
  color: #1a1400;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.55);
}

.meta {
  margin-bottom: 8px;
  font-family: var(--font-mono);
  font-size: 16px;
  color: #7a6a30;
  overflow-wrap: anywhere;
}

.note {
  font-size: 24px;
  line-height: 1.35;
  white-space: pre-wrap;
}

textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 2px solid #e0c870;
  border-radius: 10px;
  background: #fff;
  color: #1a1400;
  font: inherit;
  font-size: 24px;
  resize: vertical;
}

.delete {
  margin-top: 12px;
  padding: 6px 14px;
  border: 0;
  border-radius: 8px;
  background: #1a1400;
  color: #fff8e0;
  font-size: 18px;
  cursor: pointer;
}
</style>
