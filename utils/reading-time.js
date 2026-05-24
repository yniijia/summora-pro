const ReadingTime = {
  WORDS_PER_MINUTE: 200,

  countWords(text) {
    if (!text || !text.trim()) return 0;
    return text.trim().split(/\s+/).filter(Boolean).length;
  },

  estimateMinutes(wordCount) {
    if (!wordCount) return 0;
    return wordCount / this.WORDS_PER_MINUTE;
  },

  formatReadTime(minutes) {
    if (minutes < 1) return '< 1 min';
    return `${Math.ceil(minutes)} min`;
  },

  formatSavedTime(minutes) {
    if (minutes < 1) return '< 1 min';
    return `${Math.floor(minutes)} min`;
  },

  calculateSaved(articleWordCount, summaryWordCount) {
    const articleMinutes = this.estimateMinutes(articleWordCount);
    const summaryMinutes = this.estimateMinutes(summaryWordCount);
    const savedMinutes = Math.max(0, articleMinutes - summaryMinutes);

    return {
      articleWordCount,
      summaryWordCount,
      articleMinutes,
      summaryMinutes,
      savedMinutes,
      articleReadLabel: this.formatReadTime(articleMinutes),
      summaryReadLabel: this.formatReadTime(summaryMinutes),
      timeSavedLabel: this.formatSavedTime(savedMinutes)
    };
  }
};

if (typeof globalThis !== 'undefined') {
  globalThis.ReadingTime = ReadingTime;
}
