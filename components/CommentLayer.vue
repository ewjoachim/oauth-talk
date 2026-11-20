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

type Editing = Omit<Comment, "id" | "note"> & { id?: string; original: string };

const { currentSlideNo, clicks } = useNav();

const root = ref<HTMLElement>();
const input = ref<HTMLTextAreaElement>();
const comments = ref<Comment[]>([]);
const editing = ref<Editing | null>(null);
const note = ref("");

const here = computed(() => comments.value.filter((c) => c.slide === currentSlideNo.value && c.clicks === clicks.value));

async function call(init?: RequestInit, query = "") {
  const response = await fetch(`/__comments${query}`, init);
  comments.value = await response.json();
}

const refresh = () => call();

function open(target: Editing) {
  editing.value = target;
  note.value = target.original;
  nextTick(() => input.value?.focus());
}

function close() {
  const el = input.value;
  editing.value = null;
  note.value = "";
  el?.blur();
}

async function save() {
  const current = editing.value;
  const text = note.value.trim();
  close();
  if (!current || !text || text === current.original) return;
  const { id, original, ...draft } = current;
  if (id) await call({ method: "PATCH", body: JSON.stringify({ note: text }) }, `?id=${id}`);
  else await call({ method: "POST", body: JSON.stringify({ ...draft, note: text }) });
}

async function remove() {
  const id = editing.value?.id;
  close();
  if (id) await call({ method: "DELETE" }, `?id=${id}`);
}

async function select(c: Comment) {
  const same = editing.value?.id === c.id;
  await save();
  if (!same) open({ ...c, original: c.note });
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
  open({
    slide: currentSlideNo.value,
    clicks: clicks.value,
    x,
    y,
    element: describe(target),
    text: textNear(target),
    original: "",
  });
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

watch([currentSlideNo, clicks], save);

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
      <button class="dot" :class="{ active: editing?.id === c.id }" @mousedown.prevent @click="select(c)">
        {{ i + 1 }}
      </button>
    </div>

    <div v-if="editing" class="pin" :class="{ left: editing.x > 0.7, up: editing.y > 0.7 }" :style="at(editing)">
      <span v-if="!editing.id" class="dot active">+</span>
      <div class="card">
        <div class="meta">slide {{ editing.slide }} · click {{ editing.clicks }} · {{ editing.element }}</div>
        <textarea ref="input" v-model="note" rows="3" placeholder="Enter to save · Shift+Enter for a new line · Esc to cancel" @keydown="onKey" @blur="save" />
        <button v-if="editing.id" class="delete" @mousedown.prevent @click="remove">Delete</button>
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

.dot.active {
  opacity: 1;
  background: #fff;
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

.pin.left .card {
  left: auto;
  right: -20px;
}

.pin.up .card {
  top: auto;
  bottom: 28px;
}
</style>
