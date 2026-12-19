export function matchesTopic(pattern: string, topic: string): boolean {
  const patternLevels = pattern.split('/');
  const topicLevels = topic.split('/');

  let i = 0;

  for (; i < patternLevels.length; i++) {
    const patternLevel = patternLevels[i];

    if (patternLevel === '#') {
      return i === patternLevels.length - 1;
    }

    if (i >= topicLevels.length) {
      return false;
    }

    if (patternLevel !== '+' && patternLevel !== topicLevels[i]) {
      return false;
    }
  }

  return i === topicLevels.length;
}

export function findMatchingTopic(topic: string, patterns: string[]): string | undefined {
  return patterns.find((pattern) => matchesTopic(pattern, topic));
}
