/**
 * @nexus/native — Animation Engine (C++20)
 *
 * Keyframe-based animation system supporting easing curves,
 * panel transitions, sidebar animations, and AI panel effects.
 */

#pragma once

#include <string>
#include <vector>
#include <functional>
#include <unordered_map>

namespace nexus::renderer {

enum class EasingCurve {
    Linear,
    EaseIn,
    EaseOut,
    EaseInOut,
    Bounce,
    Spring,
};

struct Keyframe {
    float time;   // 0.0 - 1.0 normalized
    float value;
};

struct Animation {
    std::string             id;
    std::string             target;  // "sidebar" | "editor" | "ai_panel"
    std::string             property; // "opacity" | "x" | "y" | "scale"
    std::vector<Keyframe>   keyframes;
    EasingCurve             easing;
    float                   durationMs;
    bool                    looping;
    bool                    active;
};

class AnimationEngine {
public:
    AnimationEngine();
    ~AnimationEngine();

    std::string schedule(const Animation& anim);
    void        cancel(const std::string& animId);
    void        tick(float deltaMs);
    float       evaluate(const Animation& anim, float progressMs) const;
    bool        isActive(const std::string& animId) const;

private:
    std::unordered_map<std::string, Animation> _animations;
    std::unordered_map<std::string, float>      _progress; // animId -> elapsed ms

    float _applyEasing(EasingCurve curve, float t) const;
};

} // namespace nexus::renderer
