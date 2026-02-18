import { describe, it, expect } from "vitest";
import { LeadScoringEngine } from "./leadScoring";

describe("LeadScoringEngine", () => {
  const engine = new LeadScoringEngine();

  const mockLead = {
    id: "lead-1",
    source: "Portais",
    interactionCount: 5,
    lastInteraction: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 dia atrás
    messagesSent: 3,
    linksClicked: 2,
    estimatedBudget: 300000,
    location: "Nova Santa Rita, RS",
    preferredLocation: "Nova Santa Rita",
    propertyTypesInterested: ["casa", "sítio"],
  };

  it("should calculate score for a lead", () => {
    const score = engine.calculateScore(mockLead);

    expect(score).toBeDefined();
    expect(score.leadId).toBe("lead-1");
    expect(score.totalScore).toBeGreaterThan(0);
    expect(score.totalScore).toBeLessThanOrEqual(100);
    expect(["A", "B", "C", "D", "E"]).toContain(score.grade);
    expect(score.probability).toBeGreaterThan(0);
    expect(score.probability).toBeLessThanOrEqual(100);
  });

  it("should assign grade A for high scores", () => {
    const highQualityLead = {
      ...mockLead,
      source: "Pipedrive",
      interactionCount: 10,
      messagesSent: 8,
      linksClicked: 5,
      estimatedBudget: 500000,
    };

    const score = engine.calculateScore(highQualityLead);
    expect(score.grade).toBe("A");
    expect(score.probability).toBeGreaterThanOrEqual(90);
  });

  it("should assign grade E for low scores", () => {
    const lowQualityLead = {
      ...mockLead,
      source: "Instagram",
      interactionCount: 0,
      messagesSent: 0,
      linksClicked: 0,
      estimatedBudget: 0,
      location: "Outro estado",
      preferredLocation: "Outro estado",
      propertyTypesInterested: [],
    };

    const score = engine.calculateScore(lowQualityLead);
    expect(score.grade).toBe("E");
    expect(score.probability).toBeLessThan(50);
  });

  it("should rank leads by score", () => {
    const leads = [
      { ...mockLead, id: "lead-1", source: "Instagram" },
      { ...mockLead, id: "lead-2", source: "Pipedrive" },
      { ...mockLead, id: "lead-3", source: "Portais" },
    ];

    const ranked = engine.rankLeads(leads);

    expect(ranked).toHaveLength(3);
    expect(ranked[0].totalScore).toBeGreaterThanOrEqual(ranked[1].totalScore);
    expect(ranked[1].totalScore).toBeGreaterThanOrEqual(ranked[2].totalScore);
  });

  it("should filter leads by grade", () => {
    const leads = [
      { ...mockLead, id: "lead-1", source: "Pipedrive", interactionCount: 10 },
      { ...mockLead, id: "lead-2", source: "Instagram", interactionCount: 0 },
      { ...mockLead, id: "lead-3", source: "Portais", interactionCount: 5 },
    ];

    const gradeALeads = engine.filterByGrade(leads, "A");

    expect(gradeALeads).toBeDefined();
    expect(gradeALeads.every((l) => l.grade === "A")).toBe(true);
  });

  it("should get high priority leads (A and B grades)", () => {
    const leads = [
      { ...mockLead, id: "lead-1", source: "Pipedrive", interactionCount: 10 },
      { ...mockLead, id: "lead-2", source: "Instagram", interactionCount: 0 },
      { ...mockLead, id: "lead-3", source: "Portais", interactionCount: 5 },
    ];

    const highPriority = engine.getHighPriorityLeads(leads);

    expect(highPriority).toBeDefined();
    expect(highPriority.every((l) => ["A", "B"].includes(l.grade))).toBe(true);
  });

  it("should calculate statistics", () => {
    const leads = [
      { ...mockLead, id: "lead-1", source: "Pipedrive", interactionCount: 10 },
      { ...mockLead, id: "lead-2", source: "Instagram", interactionCount: 0 },
      { ...mockLead, id: "lead-3", source: "Portais", interactionCount: 5 },
    ];

    const stats = engine.getStatistics(leads);

    expect(stats.totalLeads).toBe(3);
    expect(stats.averageScore).toBeGreaterThan(0);
    expect(stats.averageScore).toBeLessThanOrEqual(100);
    expect(stats.gradeDistribution).toBeDefined();
    expect(stats.gradeDistribution.A).toBeGreaterThanOrEqual(0);
    expect(stats.highPriorityCount).toBeGreaterThanOrEqual(0);
  });

  it("should score Pipedrive source higher than Instagram", () => {
    const pipedriveScore = engine.calculateScore({
      ...mockLead,
      source: "Pipedrive",
    });

    const instagramScore = engine.calculateScore({
      ...mockLead,
      source: "Instagram",
    });

    expect(pipedriveScore.totalScore).toBeGreaterThan(instagramScore.totalScore);
  });

  it("should score leads with recent interactions higher", () => {
    const recentLead = {
      ...mockLead,
      lastInteraction: new Date(), // Agora
    };

    const oldLead = {
      ...mockLead,
      lastInteraction: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30), // 30 dias atrás
    };

    const recentScore = engine.calculateScore(recentLead);
    const oldScore = engine.calculateScore(oldLead);

    expect(recentScore.totalScore).toBeGreaterThan(oldScore.totalScore);
  });

  it("should score leads with higher budget higher", () => {
    const highBudgetScore = engine.calculateScore({
      ...mockLead,
      estimatedBudget: 500000,
    });

    const lowBudgetScore = engine.calculateScore({
      ...mockLead,
      estimatedBudget: 100000,
    });

    expect(highBudgetScore.totalScore).toBeGreaterThan(lowBudgetScore.totalScore);
  });

  it("should score leads in Nova Santa Rita higher", () => {
    const nstScore = engine.calculateScore({
      ...mockLead,
      location: "Nova Santa Rita, RS",
    });

    const otherScore = engine.calculateScore({
      ...mockLead,
      location: "São Paulo, SP",
    });

    expect(nstScore.totalScore).toBeGreaterThan(otherScore.totalScore);
  });

  it("should score leads interested in sítio higher", () => {
    const sitioScore = engine.calculateScore({
      ...mockLead,
      propertyTypesInterested: ["sítio"],
    });

    const apartmentScore = engine.calculateScore({
      ...mockLead,
      propertyTypesInterested: ["apartamento"],
    });

    expect(sitioScore.totalScore).toBeGreaterThan(apartmentScore.totalScore);
  });
});
