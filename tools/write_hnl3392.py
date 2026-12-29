import json

OUT = "data/papers/nlp/agenttuning-acl2024.json"

P = {}
P["id"] = "agenttuning-acl2024"
P["title"] = "AgentTuning: Enabling Generalized Agent Abilities for LLMs"
P["authors"] = ["Aohan Zeng", "Mingdao Liu", "Rui Lu", "Bowen Wang", "Xiao Liu", "Yuxiao Dong", "Jie Tang"]
P["year"] = 2024
P["conference"] = "ACL"
P["venue"] = "ACL 2024"
P["domain"] = "nlp"
P["arxiv_id"] = "2310.12823"
P["pdf_url"] = "https://arxiv.org/pdf/2310.12823"
P["code_url"] = "https://github.com/THUDM/AgentTuning"
P["difficulty"] = 3
P["award"] = None
P["tags"] = ["llm-agent", "instruction-tuning", "gpt-4-distillation", "fine-tuning", "data-recipe", "multi-turn"]

P["one_liner"] = "Fine-tunes Llama 2 on 1,866 filtered GPT-4 agent trajectories to build AgentLM, the first open LLM matching GPT-3.5-turbo on interactive agent tasks."

P["tldr"] = "Open LLMs failed at interactive agent tasks. New recipe: collect 1,866 filtered GPT-4 trajectories across 7 environments, fine-tune Llama 2 on them, yielding AgentLM - 10x held-in jumps, up to +176% held-out gains, general abilities intact."

P["idea_in_5"] = "Open LLMs were near-useless at interactive agent tasks while GPT-4 led. The authors suspect the gap is data, not capability. So they harvest 1,866 filtered GPT-4 trajectories across 7 environments into AgentInstruct. Fine-tuning Llama 2 chat on that mix plus general data yields AgentLM. AgentLM-70B matches GPT-3.5-turbo on agent tasks."

P["problem"] = "An LLM agent must perceive an environment, decide an action, observe the result, and repeat over many turns - calling APIs, browsing websites, querying databases, controlling an operating system. On AgentBench, GPT-4 was far ahead of every open model (Figure 1b), which left the open-source community with no trustworthy agent. The paper asks whether that gap reflects a capability deficit in open models or simply a lack of high-quality multi-turn agent training data, and whether fine-tuning on GPT-4-generated trajectories can close it without destroying the model's general abilities."

P["why_it_matters"] = "Agents are the main application frontier for open-weight models: researchers want to fine-tune, deploy locally, and audit them, which API-only GPT-4 cannot offer. AgentTuning shows a cheap, data-centric recipe - distill a teacher agent's successful trajectories, filter hard, and mix with general instructions - that lifts open models from near-zero to GPT-3.5-turbo level while keeping general skills. It became a standard reference recipe for open agent models."

P["impact"] = "The paper claims AgentLM-70B is the first open LLM that matches GPT-3.5-turbo on agent tasks, and the AgentInstruct recipe (build instructions, roll out a teacher agent, filter by success, mix-train) was widely reused by later open agent efforts. Its finding that hard filtering beats raw volume, and that generalization gains concentrate at larger model sizes, shaped subsequent agent-tuning datasets."

P["method"] = (
    "**Why open models failed at agents.**\n"
    "The starting observation is in Figure 1b: on AgentBench, GPT-4 scores 4.41 overall while the best open-sourced LLMs cluster below 1.2. The authors treat this as a data problem. Open models had been tuned on single-turn instruction data, but agent tasks require multi-turn decision making: think, act, read the environment's feedback, adapt. So the recipe has two halves. First, build AgentInstruct, a set of high-quality multi-turn trajectories produced by GPT-4 in seven environments. Second, fine-tune Llama-2-chat on AgentInstruct mixed with general-domain instructions - AgentTuning - producing the AgentLM series at 7B, 13B, and 70B. The headline claim: AgentLM-70B is the first open LLM that matches GPT-3.5-turbo on agent tasks.\n"
    "\n"
    "**Stage 1 - instruction construction.**\n"
    "AgentInstruct starts from 35,341 instructions over seven sources (Table 1). For ALFWorld, WebShop, Mind2Web, and the Knowledge Graph environment, instructions are sampled from the environments' training splits (954, 1,485, 23,378, and 2,501 respectively), deliberately avoiding test cases to limit leakage. The database task gets instructions two ways: task derivation rewrites SELECT-only queries from the BIRD text-to-SQL dataset into instructions, with GPT-4 filling in the thought process (5,302 instructions); and Self-Instruct covers database write operations (INSERT/UPDATE/DELETE) and the operating-system environment, where GPT-4 proposes tasks, solves them, and an execution script keeps only trajectories whose final state matches a reference solution (1,074 and 647 instructions). Self-instructed trajectories therefore enter already validated by execution.\n"
    "\n"
    "**Stage 2 - trajectory interaction with GPT-4.**\n"
    "A GPT-4 agent (gpt-4-0613), prompted one-shot, plays each environment in the ReAct framework: it emits a thought before every action, producing chain-of-thought rationales inside the trajectory. For budget reasons, Mind2Web trajectories are partly generated by ChatGPT (gpt-3.5-turbo-0613) instead. Two guards keep rollouts well-formed: if the model outputs the same response three times in a row, the trajectory is marked a repetitive failure; malformed actions are matched to the closest valid action by BLEU. Mind2Web trajectories are one step each, since that environment is evaluated teacher-forced.\n"
    "\n"
    "**Stage 3 - trajectory filtering.**\n"
    "Only successful trajectories survive: a trajectory earns reward r = 1 when it completes its task, with Mind2Web as the exception where partial completion counts. The filter is aggressive - 35,341 instructions collapse to 1,866 trajectories (Table 1) - and it is the paper's key lever. In the 7B ablation (Table 2), fine-tuning on unfiltered trajectories yields held-in/held-out overall scores of 1.34/0.47, while the filtered set gives 1.96/0.65. Fewer, cleaner trajectories beat more, noisier ones.\n"
    "\n"
    "**AgentTuning - mixture fine-tuning.**\n"
    "The bases are Llama-2-{7,13,70}b-chat. Training maximizes a mixture objective (Equation 1): a weighted log-likelihood with weight eta on AgentInstruct and 1 - eta on general-domain data, taken from ShareGPT (57,096 GPT-3.5 conversations and 3,670 GPT-4 conversations, sampled GPT-4:GPT-3.5 at 1:4). Eta is scanned from 0 to 1 in steps of 0.1 on the 7B model, and 0.2 is chosen - only a fifth of the signal is agent data, which protects general abilities. Training uses the multi-turn chat format with loss on model outputs only, Megatron-LM, learning rate 5e-5 for 7B/13B and 1e-5 for 70B, batch size 64, sequence length 4,096, AdamW with a cosine schedule and 2% warmup, tensor parallelism (plus pipeline parallelism for 70B).\n"
    "\n"
    "**Evaluation protocol.**\n"
    "Twelve environments split into six held-in tasks (ALFWorld, WebShop, Mind2Web, Knowledge Graph, Operating System, Database) that informed AgentInstruct, and six held-out tasks (SciWorld, MiniWoB++, HotpotQA, WebArena, ReWOO, Digital Card Game) never seen in training. Per-task scores are normalized across the evaluated models so that each averages 1, and overall scores are weighted averages with weights inversely proportional to per-model difficulty (Table 3). Decoding is greedy except WebArena, which uses nucleus sampling at p = 0.9."
)
P["walkthrough"] = [
    {"step": 1, "title": "Pick the base",
     "what": "Start from Llama-2-chat at 7B, 13B, and 70B - already conversational models with general instruction ability.",
     "why": "A chat-tuned base keeps general skills intact during agent fine-tuning."},
    {"step": 2, "title": "Build 35,341 instructions",
     "what": "Sample from training splits of four environments; derive database tasks from BIRD; self-instruct OS and DB-write tasks.",
     "why": "Training-split-only instructions avoid contaminating the evaluation test cases."},
    {"step": 3, "title": "GPT-4 plays the environments",
     "what": "A one-shot GPT-4 agent runs each instruction in a ReAct loop: thought before action, observation after.",
     "why": "ReAct traces embed chain-of-thought reasoning the student can imitate."},
    {"step": 4, "title": "Filter to successes",
     "what": "Keep only trajectories with reward r = 1 (Mind2Web: partial credit); 35,341 instructions become 1,866 trajectories.",
     "why": "Table 2: unfiltered training scores 1.34 held-in vs 1.96 filtered - quality beats volume."},
    {"step": 5, "title": "Mixed fine-tuning",
     "what": "Train on AgentInstruct mixed with ShareGPT general data at weight eta = 0.2, loss on outputs only.",
     "why": "Most of the gradient signal stays on general data, preventing catastrophic forgetting."},
    {"step": 6, "title": "Score held-in and held-out",
     "what": "Evaluate on six trained-over environments and six unseen ones; normalize each task score across models to average 1.",
     "why": "Held-out tasks reveal whether agent skill generalizes beyond the training environments."},
]

P["key_equations"] = [
    {"name": "Mixture training objective (Equation 1)",
     "latex": r"\mathcal{J}(\theta) = \eta\, \mathbb{E}_{(x,y)\sim\mathcal{D}_{\text{agent}}}\big[\log \pi_\theta(y|x)\big] + (1-\eta)\, \mathbb{E}_{(x,y)\sim\mathcal{D}_{\text{general}}}\big[\log \pi_\theta(y|x)\big]",
     "explanation": "The fine-tuning loss is a weighted average of two log-likelihoods: one over AgentInstruct's agent trajectories and one over general-domain instructions. The weight eta is scanned from 0 to 1 in steps of 0.1 on the 7B model, and eta = 0.2 is chosen, so only a fifth of the training signal comes from agent data.",
     "intuition": "Learn the agent behavior while most of the gradient still reinforces the general chat distribution, which is what keeps general abilities from collapsing.",
     "symbols": [
         {"symbol": r"\mathcal{J}(\theta)", "meaning": "the training objective being maximized"},
         {"symbol": r"\theta", "meaning": "the model parameters of the Llama-2 base being fine-tuned"},
         {"symbol": r"\eta", "meaning": "mixture weight on agent data; scanned 0 to 1 by 0.1, chosen 0.2"},
         {"symbol": r"\mathcal{D}_{\text{agent}}", "meaning": "AgentInstruct: the 1,866 filtered GPT-4 trajectories"},
         {"symbol": r"\mathcal{D}_{\text{general}}", "meaning": "ShareGPT general conversations (57,096 GPT-3.5 + 3,670 GPT-4)"},
         {"symbol": r"\pi_\theta(y|x)", "meaning": "the model's probability of response y given instruction x"},
         {"symbol": r"x, y", "meaning": "instruction and response; in multi-turn chat format, loss applies to outputs only"},
     ]},
    {"name": "Trajectory filter (written form of the paper's verbal rule)",
     "latex": r"\mathcal{D}_{\text{agent}} = \{\, (x, y) : r(x, y) \geq \tau \,\}, \quad \tau = 1",
     "explanation": "The paper states the rule in words: a trajectory is kept when it completes its task (reward r = 1), except Mind2Web trajectories with partial completion. This formula just writes that rule down; the reward itself is defined by each environment, not by a learned model.",
     "intuition": "Keep only clean successes: 35,341 instructions shrink to 1,866 trajectories, and the filtered set trains better than the unfiltered one (Table 2).",
     "symbols": [
         {"symbol": r"r(x, y)", "meaning": "task reward of trajectory (x, y): 1 if the task completed (Mind2Web: partial credit)"},
         {"symbol": r"\tau", "meaning": "keep-threshold; 1 for all environments, Mind2Web keeps r \\geq 2/3"},
         {"symbol": r"\mathcal{D}_{\text{agent}}", "meaning": "the surviving trajectories that become the fine-tuning data"},
     ]},
]

P["glossary"] = [
    {"term": "AgentInstruct", "explanation": "The paper's dataset: 1,866 filtered multi-turn trajectories built from 35,341 instructions across seven environments, generated by GPT-4 (partly ChatGPT for Mind2Web)."},
    {"term": "AgentLM", "explanation": "Llama-2-chat (7B/13B/70B) fine-tuned on AgentInstruct mixed with general instructions; the paper's model series."},
    {"term": "held-in tasks", "explanation": "Six evaluation environments (ALFWorld, WebShop, Mind2Web, Knowledge Graph, OS, Database) whose training data informed AgentInstruct."},
    {"term": "held-out tasks", "explanation": "Six environments never used in training (SciWorld, MiniWoB++, HotpotQA, WebArena, ReWOO, Digital Card Game); they measure generalization."},
    {"term": "trajectory", "explanation": "One full multi-turn interaction: the sequence of thought, action, and observation from instruction until task end."},
    {"term": "ReAct", "explanation": "Prompting framework that interleaves reasoning (a thought) with actions; used to drive the GPT-4 teacher agent and produce rationale-rich traces."},
    {"term": "task derivation", "explanation": "Instruction-construction method that rewrites existing queries (BIRD SELECT statements) into new tasks, with GPT-4 filling in thoughts; used for the database environment."},
    {"term": "Self-Instruct (agent flavor)", "explanation": "GPT-4 proposes new OS/database-write tasks and solves them; an execution script keeps only trajectories matching a reference final state."},
    {"term": "AgentBench", "explanation": "The benchmark whose Figure 1b motivates the paper: GPT-4 leads at 4.41 overall while open LLMs trail far below."},
    {"term": "overall score", "explanation": "Weighted average of per-task scores after normalizing each task across evaluated models to average 1; weights are inverse to per-task difficulty (Table 3)."},
]
P["keywords"] = [
    {"term": "LLM agent", "foundation": None, "meaning": "Model that acts in an environment over many turns, reading feedback after each action"},
    {"term": "AgentInstruct", "foundation": "react-iclr2023", "meaning": "1,866 filtered GPT-4 agent trajectories; the paper's training dataset"},
    {"term": "AgentLM", "foundation": None, "meaning": "Llama-2-chat fine-tuned with AgentInstruct; matches GPT-3.5-turbo on agent tasks at 70B"},
    {"term": "instruction tuning", "foundation": "self-instruct-acl2023", "meaning": "Fine-tuning on instruction-response pairs; here extended to multi-turn trajectories"},
    {"term": "GPT-4 distillation", "foundation": None, "meaning": "Training a smaller open model on a stronger teacher's outputs"},
    {"term": "held-out generalization", "foundation": "agentbench-iclr2024", "meaning": "Testing agent skill on environments never seen in training"},
]

P["prerequisites"] = "You should be comfortable with supervised fine-tuning of language models on instruction-response data, and with prompting a model in a chat format. The multi-turn agent setting (thought, action, observation loops) is explained in the paper itself, and the ReAct framework it uses is worth a skim beforehand. No reinforcement learning is needed - there is no policy-gradient training here; the only 'reward' is a success flag used to filter data. Basic familiarity with the evaluation idea behind AgentBench helps but is optional."

P["prerequisites_v2"] = [
    {"concept": "Supervised fine-tuning of LLMs", "one_line": "AgentTuning is pure SFT: maximize log-likelihood of good responses, mixed across two data sources.", "learn": "self-instruct-acl2023"},
    {"concept": "ReAct-style agent loops", "one_line": "The GPT-4 teacher produces thought-action-observation trajectories that the student imitates.", "learn": "react-iclr2023"},
    {"concept": "Agent benchmarks", "one_line": "AgentBench's open-vs-closed gap motivates the whole paper; held-in/held-out splits structure the evaluation.", "learn": "agentbench-iclr2024"},
]

P["read_first"] = ["react-iclr2023", "agentbench-iclr2024"]
P["read_next"] = ["gorilla-neurips2024", "webagent-r1-emnlp2025"]

P["reading_guide"] = "Read the introduction for the data-not-capability thesis, then Figure 2 which pictures the entire pipeline. Section 3 (AgentInstruct) is the core: skim the instruction-construction details but study the filtering rule and Table 2, the paper's strongest evidence. Table 4 holds the main results - read the held-in and held-out overall columns first, then per-task rows. Figure 3 tells you what actually changed inside the model (elementary errors drop), and Figure 4's case study makes it concrete. The ablation (Table 5) answers 'did we just forget everything else?' - no."

P["pseudocode"] = (
    "# AgentInstruct construction\n"
    "instructions = train_split_samples(ALFWorld, WebShop, Mind2Web, KG)\n"
    "             + task_derivation(BIRD_select_queries)          # GPT-4 fills thoughts\n"
    "             + self_instruct(OS, DB_writes)                  # keep only trajectories passing an execution check\n"
    "\n"
    "trajectories = []\n"
    "for x in instructions:                                       # 35,341 instructions\n"
    "    traj = GPT-4 plays environment in ReAct loop             # thought before each action\n"
    "    if same output repeated 3 times: traj = repetitive failure\n"
    "    r = 1 if task completed else 0                           # Mind2Web: partial credit\n"
    "    if r >= tau: trajectories.append(traj)                   # tau = 1; Mind2Web keeps r >= 2/3\n"
    "# -> 1,866 filtered trajectories (AgentInstruct)\n"
    "\n"
    "# AgentTuning\n"
    "loss = eta * mean_logprob(AgentInstruct) \\\n"
    "     + (1 - eta) * mean_logprob(ShareGPT_general)            # eta = 0.2, loss on outputs only\n"
    "AgentLM = fine_tune(Llama-2-chat, loss)                      # 7B/13B/70B, Megatron-LM"
)

P["paper_figures"] = [
    {"file": "assets/figs/hnl3392/fig2_overview.png",
     "label": "Figure 2",
     "section": "idea",
     "what_to_see": "The full pipeline: held-in tasks feed instruction generation, GPT-4 rollout, and filtering into AgentInstruct; AgentLM is then fine-tuned from a mixture of AgentInstruct and general-domain instructions; the arrow to 'more agent tasks' is the held-out generalization claim.",
     "caption": "Figure 2: An overview of AgentInstruct and AgentTuning. The construction of AgentInstruct, consisting of instruction generation, trajectory interaction, and trajectory filter. AgentLM is fine-tuned using a mixture of AgentInstruct and general-domain instructions."},
    {"file": "assets/figs/hnl3392/fig1_agentlm_perf.png",
     "label": "Figure 1",
     "section": "results",
     "what_to_see": "Left: AgentLM (orange) towers over Llama 2 (gray) on held-in tasks at all three sizes, and on held-out tasks the 70B bar reaches GPT-3.5's green bar (+176%). Right: the AgentBench landscape motivating the work - GPT-4 at 4.41, open LLMs mostly below 1.2.",
     "caption": "Figure 1: (a) AgentLM exhibits superior performance. AgentLM is a series of models fine-tuned on the foundation of Llama 2 chat. Moreover, its generalization capability on held-out tasks is on par with GPT-3.5; (b) This figure is directly re-printed from AgentBench (Liu et al., 2023) with permission. Open LLMs significantly underperforms API-based LLMs."},
    {"file": "assets/figs/hnl3392/fig3_error_contrib.png",
     "label": "Figure 3",
     "section": "story",
     "what_to_see": "(a) Llama 2's failed trajectories are dominated by elementary errors - invalid action, repetition, refusal - and AgentLM's bars for these nearly vanish, landing between GPT-3.5 and GPT-4. (b) The task-effect heatmap: training on almost any single task still improves other tasks (diagonal is best), showing cross-task transfer except from Mind2Web.",
     "caption": "Figure 3: Error and contribution analysis of AgentTuning. (a) Proportion of failed trajectories versus the type of the first error. AgentTuning significantly reduces the occurrence of elementary errors; (b) The contribution of each individual task. Training solely on one task also promotes performance on other tasks."},
    {"file": "assets/figs/hnl3392/fig4_case_study.png",
     "label": "Figure 4",
     "section": "story",
     "what_to_see": "Side-by-side traces. (a) ALFWorld: Llama-2-70b-chat loops 'check garbagecan 1 again' until the task fails; AgentLM-70B notices the empty cabinet and moves on. (b) Knowledge Graph: Llama-2 refuses and asks the user to implement a missing function; AgentLM-70B issues a valid get_neighbors call instead.",
     "caption": "Figure 4: Comparison case study on ALFWorld and Knowledge Graph between Llama-2-70b-chat and AgentLM-70B. (a) For the ALFWorld task, Llama-2-70b-chat repeated the same action ultimately failing to complete the task, while AgentLM-70B adjusted its actions after a failure. (b) For the Knowledge Graph task, Llama-2-70b-chat refused to fix the function call and instead demanded the user to implement the function upon encountering an error. In contrast, AgentLM-70B provided the correct function call."},
]
P["results_tables"] = [
    {"title": "Overall scores on held-in and held-out agent tasks (Table 4)",
     "columns": ["Model", "Held-in overall", "Held-out overall"],
     "rows": [
         ["GPT-3.5-turbo", "1.59", "1.49"],
         ["GPT-4", "2.75", "2.13"],
         ["Llama-2-chat 7B", "0.19", "0.38"],
         ["AgentLM-7B", "1.96", "0.67"],
         ["Llama-2-chat 13B", "0.20", "0.49"],
         ["AgentLM-13B", "2.11", "0.78"],
         ["Llama-2-chat 70B", "0.27", "0.51"],
         ["AgentLM-70B", "2.55", "1.40"],
     ]},
    {"title": "AgentInstruct composition (Table 1)",
     "columns": ["Source", "Split", "Instructions", "Filtered trajectories", "Avg. turns", "Filtered %"],
     "rows": [
         ["ALFWorld", "train", "954", "336", "13.52", "35.2%"],
         ["WebShop", "train", "1,485", "351", "3.68", "23.6%"],
         ["Mind2Web", "train", "23,378", "122", "1.001", "0.52%"],
         ["Knowledge Graph", "train", "2,501", "324", "6.04", "13.0%"],
         ["Operating System", "self-instruct", "647", "195", "3.85", "30.1%"],
         ["Database (writes)", "self-instruct", "1,074", "178", "2.13", "16.6%"],
         ["Database (derived)", "task derivation", "5,302", "360", "2.03", "6.79%"],
         ["Total", "", "35,341", "1,866", "", ""],
     ]},
    {"title": "Ablation: agent vs. general training data (Table 5, 7B models)",
     "columns": ["Training mixture", "Held-in", "Held-out", "General"],
     "rows": [
         ["AgentInstruct + general data", "1.96", "0.67", "0.63"],
         ["General data only", "0.38", "0.64", "0.61"],
         ["AgentInstruct only", "1.34", "0.09", "0.22"],
     ]},
]

P["results_takeaways"] = [
    {"claim": "AgentTuning closes most of the open-vs-closed agent gap",
     "evidence": "AgentLM-7B reaches a held-in overall of 1.96, above GPT-3.5-turbo's 1.59, while its base Llama-2-chat-7B scores 0.19 - a ~10x jump from 1,866 trajectories.",
     "source": "Table 4"},
    {"claim": "The largest held-out generalization jump comes at 70B",
     "evidence": "AgentLM-70B's held-out overall rises from 0.51 to 1.40 (+176% relative), on par with GPT-3.5-turbo's 1.49; the paper speculates a larger size may be needed for generalization.",
     "source": "Table 4"},
    {"claim": "Filtering beats volume",
     "evidence": "Training on the 1,866 filtered trajectories lifts held-in from 1.34 to 1.96 at 7B, versus 35,341 unfiltered instructions; the filter keeps only successful rollouts.",
     "source": "Table 2"},
]

P["metrics"] = [
    {"name": "Normalized task score", "meaning": "Each task's raw success rate is divided by the average across compared models, so scores are comparable across environments", "better": "higher", "context": "Basis of the per-task numbers in Tables 3-5"},
    {"name": "Overall score", "meaning": "Weighted average of normalized per-task scores, with weights inversely proportional to task difficulty", "better": "higher", "context": "The headline held-in / held-out / general columns of Table 4"},
    {"name": "Task success reward", "meaning": "Binary flag from the environment: 1 when the task is completed, else 0; Mind2Web uses partial credit instead", "better": "higher", "context": "Gates AgentInstruct filtering: only successful trajectories are kept"},
]

P["self_check"] = [
    {"q": "Why does AgentTuning generate instructions only from training splits, and what does it do when no split exists?",
     "a": "Training splits keep the test environments clean so held-in/held-out numbers are not contaminated. For the Operating System and Database (write) tasks, where no train split exists, the authors use self-instruct: GPT-4 proposes new instructions that are kept only if an execution check passes."},
    {"q": "What does the mixing coefficient control, and what value was chosen?",
     "a": "It weights the log-likelihood of AgentInstruct trajectories against general-domain (ShareGPT) instructions in the fine-tuning loss. The authors scan it from 0 to 1 in steps of 0.1 on the 7B model and choose 0.2 - mostly general data with a small dose of agent data."},
    {"q": "Which error types does AgentTuning actually eliminate?",
     "a": "The elementary errors that plague Llama-2: invalid actions, short- and long-term repetition, and refusals. In Figure 3a these bars nearly vanish for AgentLM, which lands between GPT-3.5 and GPT-4; the remaining failures are more complex strategic errors."},
]

P["discussion_questions"] = [
    "Would reinforcement learning on environment rewards beat imitation of GPT-4 trajectories, and what would it cost?",
    "Mind2Web contributed only 122 usable trajectories at an average length of 1 turn - is web-agent data fundamentally different to imitate, or was the setup mismatched?",
    "If a model only needs 1,866 trajectories, how much diversity of environments do you need before new agent tasks add nothing?",
    "The paper speculates that generalization needs scale (the biggest held-out gain is at 70B). Would you predict AgentTuning-style SFT breaks down at 3B, or improves?",
    "Distillation ties the student to the teacher's error profile. How would you measure and remove dependence on GPT-4's specific style?",
]

P["remember"] = [
    "AgentInstruct: 1,866 filtered GPT-4 trajectories from 35,341 instructions.",
    "Fine-tune with eta=0.2: mostly general data, small agent dose.",
    "Filtering beats volume: unfiltered 1.34 held-in, filtered 1.96.",
]

P["toy_example"] = (
    "Toy example - every number here is invented for illustration, not from the paper. "
    "Imagine the kitchen environment asks the agent: 'put a clean lettuce in the salad drawer'. "
    "Rollout A: the GPT-4 teacher says 'take lettuce 1', sees it is dirty, says 'clean lettuce with sink', "
    "and finishes in 5 turns; the environment returns success, so this trajectory is kept. "
    "Rollout B: the teacher emits the identical action 'take lettuce 1' three times and never finishes; "
    "it is discarded as a repetitive failure. Now mix data for fine-tuning: out of every 10 batches, "
    "2 contain kept agent trajectories and 8 contain ordinary conversations (this 0.2 mix is illustrative). "
    "The student imitates Rollout A's recover-from-failure pattern while its chat skills stay intact. "
    "At evaluation a similar unseen instruction - 'put a hot dog in the microwave' - "
    "triggers the useful behavior: act, notice failure, adjust."
)

P["limitations"] = "The paper has no formal Limitations section; these are the caveats visible in its own analysis. First, held-out gains are much smaller than held-in jumps: at 7B the held-out overall rises only from 0.38 to 0.67, so the recipe helps most on tasks resembling the training environments. Second, the generalization leap appears size-dependent - the +176% held-out gain is at 70B - and the paper itself only speculates that a larger capacity may be needed to generalize. Third, training on agent data alone hurts: the agent-only ablation collapses on held-out tasks (0.09 at 7B), so general data is load-bearing, not decorative. Fourth, instructions derived from Self-Instruct and task derivation carry test-leakage risk, which the authors check for in Appendix B without finding evidence. Fifth, part of Mind2Web used ChatGPT as the trajectory generator to save budget, so trajectories there do not all come from GPT-4."

P["experiments"] = "The evaluation protocol follows AgentBench: seven held-in environments (the AgentInstruct training sources, re-rolled for testing) and several held-out environments, with scores normalized across models so each task averages 1. Greedy decoding is used except for WebArena, which uses nucleus sampling at p=0.9. AgentLM-7B already exceeds GPT-3.5-turbo's held-in overall (1.96 vs 1.59), and AgentLM-70B is the first open model to draw close to GPT-3.5 on held-out tasks (1.40 vs 1.49). On general benchmarks the fine-tuning is nearly free: MMLU moves from 48.0/54.3/62.1 for Llama-2-chat 7B/13B/70B to 48.7/53.6/59.5 for AgentLM, and HumanEval, GSM8K and MT-Bench scores stay within a few points of the base models. The error analysis (Figure 3a) shows the mechanism: elementary failures - invalid actions, repetition, refusal - mostly disappear, leaving harder strategic errors behind."

P["analogy"] = "AgentInstruct is like a flight simulator: GPT-4 flies thousands of practice missions, instructors keep only the clean landings, and the student pilot - Llama 2 - trains on those recordings plus everyday conversation, so she handles real cockpits without forgetting how to talk."

P["diagram"] = {"mermaid": "flowchart LR\n    A[35,341 instructions from 7 sources] --> B[GPT-4 plays ReAct loop in environments]\n    B --> C{Task completed?}\n    C -- yes --> D[1,866 filtered trajectories = AgentInstruct]\n    C -- no --> E[discard]\n    D --> F[Mixed fine-tuning at eta=0.2 with ShareGPT general data]\n    E --> F\n    F --> G[AgentLM 7B / 13B / 70B]"}

P["time_to_read"] = {"quick": 8, "full": 30}
P["sources"] = ["https://arxiv.org/abs/2310.12823", "https://github.com/THUDM/AgentTuning"]
P["verified"] = True

json.dump(P, open(OUT, "w"), indent=2, ensure_ascii=False)
print("wrote", OUT)