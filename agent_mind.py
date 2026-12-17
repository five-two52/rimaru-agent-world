from __future__ import annotations

import random
from collections import deque
from dataclasses import dataclass, field
from typing import Deque, Dict, List, Optional


GOALS = ("EXPLORE", "SOCIALIZE", "LEARN", "BUILD", "RECHARGE", "GUARD")
EMOTIONS = ("curious", "content", "focused", "lonely", "excited", "tired")


@dataclass
class AgentMind:
    personality: str
    role: str
    goal: str = "EXPLORE"
    emotion: str = "curious"
    will: float = 0.75
    curiosity: float = 70.0
    social: float = 55.0
    confidence: float = 60.0
    rest: float = 80.0
    relationships: Dict[str, float] = field(default_factory=dict)
    memories: Deque[Dict[str, object]] = field(default_factory=lambda: deque(maxlen=20))
    decision_cooldown: float = 8.0

    def remember(self, event: str, importance: int = 1) -> None:
        self.memories.append({"event": event, "importance": importance})

    def adjust_relationship(self, agent_id: str, amount: float) -> float:
        value = max(-100.0, min(100.0, self.relationships.get(agent_id, 0.0) + amount))
        self.relationships[agent_id] = value
        return value

    def tick(self, energy: float, nearby_agent_count: int, distance: float, dt: float) -> None:
        self.rest = max(0.0, min(100.0, energy))
        self.curiosity = max(0.0, min(100.0, self.curiosity - dt * 0.12 + (1.0 if distance > 20 else 0.0)))
        self.social = max(0.0, min(100.0, self.social - dt * 0.08))
        if nearby_agent_count:
            self.social = min(100.0, self.social + nearby_agent_count * dt * 0.25)
        self.confidence = max(0.0, min(100.0, self.confidence + dt * 0.05))
        self.decision_cooldown = max(0.0, self.decision_cooldown - dt)

        if self.rest < 25:
            self.emotion = "tired"
        elif self.social < 25:
            self.emotion = "lonely"
        elif self.curiosity > 78:
            self.emotion = "excited"
        else:
            self.emotion = random.choice(("curious", "content", "focused"))

    def choose_goal(self, energy: float, nearby_agent_count: int, skill_count: int) -> str:
        choices: Dict[str, float] = {goal: 1.0 for goal in GOALS}

        if energy < 35:
            choices["RECHARGE"] += 8
        if nearby_agent_count:
            choices["SOCIALIZE"] += 5
            choices["LEARN"] += 2
        if self.curiosity > 65:
            choices["EXPLORE"] += 4
        if skill_count < 4:
            choices["LEARN"] += 3
        if self.role == "Builder":
            choices["BUILD"] += 5
        if self.role == "Scholar":
            choices["LEARN"] += 5
        if self.role == "Scout":
            choices["EXPLORE"] += 5
        if self.social < 35:
            choices["SOCIALIZE"] += 6

        if self.emotion == "lonely":
            choices["SOCIALIZE"] += 5
        if self.emotion == "tired":
            choices["RECHARGE"] += 7

        return max(choices, key=choices.get)

    def to_dict(self) -> dict:
        return {
            "personality": self.personality,
            "role": self.role,
            "goal": self.goal,
            "emotion": self.emotion,
            "will": round(self.will, 2),
            "curiosity": round(self.curiosity, 2),
            "social": round(self.social, 2),
            "confidence": round(self.confidence, 2),
            "rest": round(self.rest, 2),
            "relationships": self.relationships,
            "memories": list(self.memories),
            "decisionCooldown": round(self.decision_cooldown, 2),
        }

    @classmethod
    def from_dict(cls, data: dict) -> "AgentMind":
        mind = cls(
            personality=str(data.get("personality", "Curious Explorer")),
            role=str(data.get("role", "Scout")),
            goal=str(data.get("goal", "EXPLORE")),
            emotion=str(data.get("emotion", "curious")),
            will=float(data.get("will", 0.75)),
            curiosity=float(data.get("curiosity", 70)),
            social=float(data.get("social", 55)),
            confidence=float(data.get("confidence", 60)),
            rest=float(data.get("rest", 80)),
            relationships=dict(data.get("relationships", {})),
            decision_cooldown=float(data.get("decisionCooldown", 8)),
        )
        for memory in data.get("memories", [])[-20:]:
            if isinstance(memory, dict):
                mind.remember(str(memory.get("event", "")), int(memory.get("importance", 1)))
        return mind
