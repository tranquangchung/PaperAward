import json
P = "data/papers/ml/maddpg-neurips2017.json"
d = json.load(open(P))
d["figure_anim"] = {"figure": "assets/figs/maddpg-neurips2017/fig1.png", "source": "Figure 1 of the paper", "steps": [
    {"caption": "The multi-agent MADDPG architecture: decentralized actors with a centralized critic. N agents act from their own local observations, but each agent's critic is trained on the actions and observations of all agents at once. Two nested loops are drawn: execution in red, training in green."},
    {"caption": "Execution. During the rollout, each agent runs its own deterministic policy — the red boxes labeled one through N — mapping its local observation to an action. Agents act solely on what they observe; no communication or shared state is required at this stage, exactly as in a decentralized execution system.", "focus": [[0.06, 0.17, 0.94, 0.72]]},
    {"caption": "The per-agent memory. Each policy takes as input a recurrent state paired with the agent's observation: a circle holding the observation next to a circle holding the action just taken. Feeding the previous action into the policy lets each agent's behavior depend on the recent history of play, which is essential in partially observable multi-agent settings.", "focus": [[0.1, 0.4, 0.33, 0.66]]},
    {"caption": "The centralized critics. The green boxes below hold one critic per agent, but each critic sees the observations and the actions of every agent — note the arrows crossing from all agents into all critics. With full knowledge of the joint action, each critic can evaluate whether the current policy is good, even though no agent knows the others' observations. This is the central trick: centralized training over decentralized execution.", "focus": [[0.06, 0.72, 0.94, 1.0]]},
    {"caption": "Training. The critics' gradients flow back through the actors and their memory (the outer green dashed loop), updating every policy so that each agent's action maximizes its own critic while all critics account for the other agents. Repeated rollouts and updates let the N agents learn coordinated behavior without ever sharing observations at run time."}
]}
with open(P, "w") as f:
    f.write(json.dumps(d, indent=1, ensure_ascii=False) + "\n")
print("written")