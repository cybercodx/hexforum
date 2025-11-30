import type { User, Board, Thread, Post, ModerationFlag, AnalyticsEvent, AIResponse } from './types';
export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Cipher', avatarUrl: 'https://i.pravatar.cc/150?u=u1', title: 'Kernel Hacker', reputation: 1500, badges: ['Expert', 'Moderator'] },
  { id: 'u2', name: 'Glitch', avatarUrl: 'https://i.pravatar.cc/150?u=u2', title: 'Red Teamer', reputation: 1250, badges: ['Veteran'] },
  { id: 'u3', name: 'Root', avatarUrl: 'https://i.pravatar.cc/150?u=u3', title: 'Malware Analyst', reputation: 980, badges: ['Contributor'] },
  { id: 'u4', name: 'Proxy', avatarUrl: 'https://i.pravatar.cc/150?u=u4', title: 'DevSecOps', reputation: 720, badges: ['Contributor'] },
];
export const MOCK_BOARDS: Board[] = [
  {
    id: 'b1',
    name: 'Exploit Development',
    description: 'Advanced techniques in vulnerability exploitation.',
    threadCount: 128,
    postCount: 1024,
    latestPost: {
      threadId: 't1',
      threadTitle: 'Bypassing ASLR on modern Linux kernels',
      author: MOCK_USERS[0],
      timestamp: Date.now() - 1000 * 60 * 5,
    }
  },
  {
    id: 'b2',
    name: 'Reverse Engineering',
    description: 'Disassembling and analyzing proprietary software.',
    threadCount: 256,
    postCount: 2048,
    latestPost: {
      threadId: 't2',
      threadTitle: 'Deobfuscating .NET assemblies with de4dot',
      author: MOCK_USERS[2],
      timestamp: Date.now() - 1000 * 60 * 30,
    }
  },
  {
    id: 'b3',
    name: 'Red Teaming & C2',
    description: 'Command & Control infrastructure and tradecraft.',
    threadCount: 96,
    postCount: 768,
    latestPost: {
      threadId: 't3',
      threadTitle: 'Domain fronting with Cloudflare Workers',
      author: MOCK_USERS[1],
      timestamp: Date.now() - 1000 * 60 * 120,
    }
  },
];
export const MOCK_POSTS: Post[] = [
  {
    id: 'p1',
    threadId: 't1',
    author: MOCK_USERS[1],
    body: 'Good question. The key is finding a reliable info leak. `dmesg` can sometimes leak kernel pointers if you have local access, but for remote exploits, you need something more subtle. Have you looked into timing side-channels?',
    createdTs: Date.now() - 1000 * 60 * 4,
  },
  {
    id: 'p2',
    threadId: 't1',
    author: MOCK_USERS[0],
    body: 'Timing side-channels are interesting but seem unreliable across different hardware. I was thinking more along the lines of exploiting uninitialized stack variables. There have been a few CVEs related to that recently.',
    createdTs: Date.now() - 1000 * 60 * 3,
  },
  {
    id: 'p3',
    threadId: 't3',
    author: MOCK_USERS[3],
    body: 'This is a great setup. One thing to watch out for is Cloudflare\'s logging. Make sure your worker code doesn\'t inadvertently log sensitive C2 traffic that could be discovered during an investigation.',
    createdTs: Date.now() - 1000 * 60 * 110,
  },
];
export const MOCK_THREADS: Thread[] = [
  {
    id: 't1',
    boardId: 'b1',
    title: 'Bypassing ASLR on modern Linux kernels',
    author: MOCK_USERS[0],
    tags: ['linux', 'kernel', 'exploitation', 'aslr'],
    createdTs: Date.now() - 1000 * 3600 * 2,
    updatedTs: Date.now() - 1000 * 60 * 5,
    pinned: true,
    locked: false,
    viewCount: 12500,
    replyCount: 42,
    body: 'Looking for a discussion on modern techniques to bypass ASLR on recent Linux kernels (5.x+). Standard ret2libc is becoming less reliable. Let\'s discuss info leaks, partial overwrites, and other advanced methods.\n\n```c\n#include <stdio.h>\n\nint main() {\n    printf("Hello, ASLR!\\n");\n    return 0;\n}\n```'
  },
  {
    id: 't2',
    boardId: 'b2',
    title: 'Deobfuscating .NET assemblies with de4dot',
    author: MOCK_USERS[2],
    tags: ['dotnet', 'reverse-engineering', 'deobfuscation'],
    createdTs: Date.now() - 1000 * 3600 * 24,
    updatedTs: Date.now() - 1000 * 60 * 30,
    pinned: false,
    locked: false,
    viewCount: 8200,
    replyCount: 15,
    body: 'Has anyone had success with de4dot against recent ConfuserEx protections? It seems to be failing on the latest versions. Are there alternative tools or manual approaches that work better?'
  },
  {
    id: 't3',
    boardId: 'b3',
    title: 'Domain fronting with Cloudflare Workers',
    author: MOCK_USERS[1],
    tags: ['c2', 'red-team', 'cloudflare', 'evasion'],
    createdTs: Date.now() - 1000 * 3600 * 48,
    updatedTs: Date.now() - 1000 * 60 * 120,
    pinned: false,
    locked: false,
    viewCount: 21000,
    replyCount: 88,
    body: 'Setting up a resilient C2 infrastructure using Cloudflare Workers for domain fronting. This seems to be a solid way to bypass network-level indicators. Sharing my setup notes and looking for feedback.'
  },
  {
    id: 't4',
    boardId: 'b1',
    title: 'Heap spraying techniques for browser exploits',
    author: MOCK_USERS[3],
    tags: ['browser', 'exploitation', 'heap'],
    createdTs: Date.now() - 1000 * 3600 * 72,
    updatedTs: Date.now() - 1000 * 3600 * 12,
    pinned: false,
    locked: false,
    viewCount: 5400,
    replyCount: 23,
    body: 'A deep dive into modern heap spraying techniques for Chrome/V8. How to achieve reliable memory layout for UAF exploits.'
  }
];
export const MOCK_FLAGS: ModerationFlag[] = [
  { id: 'f1', postId: 'p1', reason: 'Potential spam or off-topic content.', status: 'pending' },
  { id: 'f2', postId: 'p3', reason: 'Contains sensitive information.', status: 'pending' },
];
export const MOCK_ANALYTICS: AnalyticsEvent[] = Array.from({ length: 50 }).map((_, i) => ({
  id: `a${i}`,
  type: Math.random() > 0.2 ? 'view' : 'post',
  threadId: MOCK_THREADS[i % MOCK_THREADS.length].id,
  timestamp: Date.now() - 1000 * 60 * 60 * i,
}));
export const MOCK_AI_RESPONSES: AIResponse[] = [
  { summary: 'This thread discusses kernel exploitation techniques.', tags: ['linux', 'kernel'], sentiment: 'neutral' },
  { summary: 'A conversation about C2 infrastructure and evasion.', tags: ['c2', 'red-team'], sentiment: 'neutral' },
];