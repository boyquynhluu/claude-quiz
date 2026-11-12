# CCAR-F — Claude Agent SDK — Practice Quiz (222 questions)

# Part 1 — 162 questions

Source: https://practice-course.dbdhyf4kc8.workers.dev/certifications/ccar-f/quiz/practice

Correct answer marked with `[✔]`. Each option includes the site's explanation for why it is or isn't correct.

---

## Q1. A developer asks the agent to investigate why a specific API endpoint intermittently returns 500 responses. The codebase has 200+ files and the developer doesn't know which components are involved. The agent must trace the error through routing, middleware, business logic, and database layers.

What task decomposition approach would be most effective?

**A.** Have the agent first create a comprehensive plan mapping all code paths through documented components before beginning any exploration or code reading.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B.** Define a fixed sequence of investigation steps upfront—grep for error handlers, then examine middleware, then check database queries, then examine middleware-woven code.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**C. [✔]** Have the agent dynamically generate investigation subtasks based on what it discovers at each step, adapting its exploration plan as new information about the error path emerges.
> Debugging is adaptive by nature — each file you read changes the most useful next step. Let the agent follow the evidence.

**D.** Run parallel worker agents on the file system of four layers, then combine their findings to reconstruct the complete error path.
> This adds coordination overhead and is not justified unless the work is clearly separable into independent subtasks.

---

## Q2. Your agent needs to insert a new helper function into the middle of a 150-line utility module, between two existing functions. The Edit tool fails because its old_string parameter cannot find unique text to match – the file has repetitive docstrings, variable names, and structural patterns.

What's the most reliable way to complete this insertion?

**A.** Use Edit with an extremely long old_string capturing 30+ lines of context to guarantee uniqueness
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Use Bash to append the function definition to the end of the file using heredoc syntax
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Use Read to load the file, add the function at the appropriate location, then Write the updated file
> When old_string cannot find unique text because the file has many repeating patterns, the most reliable way is to read the entire file (Read), edit

**D.** Use Edit's replace_all parameter to target a common pattern and embed the new function in the replacement text
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q3. An engineer used Claude Code yesterday to investigate authentication flows in a legacy monolith, building up significant context over a 2-hour session. Today she wants to continue that specific investigation. She's worked on three other codebases since then and knows the session was named "auth-deep-dive".

How should she resume?

**A.** Start fresh and re-read the same files
> Starting over throws away useful context that the scenario is trying to preserve, so it adds cost without solving the underlying problem.

**B.** Use --session-id with the UUID from yesterday's session transcript file
> Dumping the full transcript adds noise and makes it harder for the next actor to find the key facts quickly.

**C. [✔]** Use --resume auth-deep-dive to load that specific session by name
> --resume allows resuming a specific session by name. --continue only continues the most recent session (not the session 2 days ago), and --session-id needs a specific UUID, not a name.

**D.** Use --continue to pick up where the most recent conversation left off
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q4. An engineer's exploration subagent spent 30 minutes analyzing a legacy payment system, reading 47 files and documenting data flows. The session was interrupted when the engineer's connection dropped. While away, a teammate merged a PR that renamed two utility functions. The engineer wants to continue the same exploration.

What's the most effective approach?

**A.** Resume the subagent from its previous transcript without mentioning the changes–the architecture understanding remains valid.
> Resuming without explicitly incorporating the new changes risks carrying stale assumptions forward into the next step.

**B.** Launch a fresh subagent and include the prior transcript in the initial prompt for context.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** Launch a fresh subagent with a summary of prior findings.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**D. [✔]** Resume the subagent from its previous transcript and inform it about the renamed functions.
> Continuing from the old transcript with updated information about renamed functions is optimal: keep the accumulated 30 minutes of architectural context intact, while notifying agents about specific changes to avoid re-analyzing from scratch.

---

## Q5. Your agent has spent 25 minutes exploring a game engine's rendering subsystem–reading shader code, buffer management, and frame synchronization logic. An engineer now asks it to understand how the physics engine integrates with rendering for collision debug overlays. You notice recent responses reference "typical rendering patterns" rather than the specific VulkanPipeline and FrameGraph classes it discovered earlier.

What's the most effective approach?

**A.** Use /clear to reset context completely, then start fresh with physics exploration using file paths from the project's CLAUDE.md.
> Resetting context can throw away useful information and does not by itself create a better investigation strategy.

**B.** Continue in the current context with more targeted prompts referencing the specific classes by name.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C. [✔]** Summarize key rendering findings, then spawn a sub-agent for physics exploration with that summary in its initial context.
> The generic "typical rendering patterns" responses signal context degradation from a long, bloated session, so the fix is to compact the valuable rendering knowledge into a summary and hand it to a sub-agent with a fresh context for the physics task. This follows Anthropic's context-management best practice of summarization plus sub-agents with clean contexts, preserving the specific VulkanPipeline/FrameGraph findings that the integration task depends on, unlike A (loses knowledge), B (sub-agent lacks needed rendering context and synthesis happens in the degraded context), or D (continues in a degraded context).

**D.** Spawn a sub-agent to explore physics independently, then manually synthesize its findings with the rendering knowledge accumulated in the main conversation.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q6. An engineer asks the agent to find all callers of a function before removing it. The function is defined in a core library but is also exposed through wrapper modules that rename the function for domain-specific use (e.g., calculateTax in the library becomes computeOrderTax in the orders module).

What exploration strategy will most reliably identify all callers?

**A. [✔]** Read the library and wrapper modules to identify all exposed names for the function, then Grep for each name across the codebase.
> Because the function is exposed through many wrapper modules with different names, it is necessary to determine ALL names (original + aliases in wrappers), then Grep each name. Only Grep the original name (B) will miss callers using wrappers.

**B.** Use Grep to find all files that import from the library or wrapper modules, then read each file to check whether it uses the function.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**C.** Use Grep to search for the function's original name across the codebase.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**D.** Search for the function name in project documentation to understand intended usage patterns and navigate to documented integration points.
> Documentation may give useful background, but it is not a reliable way to discover every real caller or usage path in code.

---

## Q7. During testing, you observe that in extended exploration sessions (30+ minutes), the agent starts giving inconsistent answers about code structure it discussed earlier. Engineers report having to repeat context about modules they've already explored.

What's the most effective approach to address this?

**A.** Create summaries of all source files before exploration begins, loading only these compressed representations into context.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B. [✔]** Have the agent maintain a scratchpad file that records key findings, referencing it for subsequent questions.
> Context window is limited and after 30+ minutes, old information is pushed out. Maintain a scratchpad file to record key findings so the agent can refer back to them without depending on memory in the context.

**C.** Switch to a higher-capacity model tier to provide more context window space for accumulated exploration data.
> Changing model size affects capacity or cost, but it does not directly fix the workflow mistake described in the question.

**D.** Implement automatic context clearing every 15 minutes to ensure the agent starts with fresh, uncontaminated context.
> Clearing context blindly removes useful information and treats the symptom rather than designing a better way to preserve what matters.

---

## Q8. After adding an MCP server with specialized code refactoring tools (extract_function, rename_variable, inline_function), you notice the agent still uses basic text manipulation via Write and Bash sed commands for refactoring tasks. The MCP server is connected and working. Examining the configuration, you find each MCP tool has a minimal description like "extract_function: extracts a function from code."

What's the most effective way to improve adoption of the MCP refactoring tools?

**A.** Accept this as expected behavior since simpler tools like sed are more predictable than specialized refactoring tools.
> Treating the behavior as acceptable leaves the adoption problem unsolved instead of improving the agent’s decision-making.

**B.** Remove the Write tool from the agent's configuration for refactoring sessions so it must use the MCP tools for code modifications.
> Forcing tool use by removing alternatives may change behavior, but it does not solve the real issue of helping the agent understand when the specialized tool is appropriate.

**C.** Implement a request classifier that detects refactoring intent and automatically routes those requests to the MCP server before the agent processes them.
> This still leaves the critical decision to model discretion, which is exactly what the scenario says is failing.

**D. [✔]** Enhance the MCP tool descriptions to explain when each tool is preferable to text manipulation and clarify expected inputs and outputs.
> Tool selection is driven by the descriptions Claude sees. When the MCP tools say 'extracts a function from code' and Write/sed come with rich documentation, Claude picks Write/sed. Beef up the descriptions.

---

## Q9. An engineer asks the agent to investigate error handling in a legacy payment processing module spanning 15 files. After reading the first 8 files, the agent's responses are becoming noticeably less accurate—it's forgetting previously discovered code patterns and hasn't yet located all test files or traced the complete data flow.

What's the most effective approach to complete this investigation?

**A.** Use Grep to search for specific function names across remaining files, reducing the content loaded into context.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**B. [✔]** Spawn a subagent to explore the remaining files, providing a summary of discovered patterns as its initial context.
> When the agent is losing context after reading too many files, spawning a new subagent with a summary of the current findings is the optimal way to continue the investigation. The main agent coordinates while the subagent explores with clean context.

**C.** Close the current context with /clear and start fresh, re-reading only the most critical files.
> Starting over throws away useful context that the scenario is trying to preserve, so it adds cost without solving the underlying problem.

**D.** Document a summary of findings so far in a file, then start fresh with a new context using that summary as reference.
> Starting over throws away useful context that the scenario is trying to preserve, so it adds cost without solving the underlying problem.

---

## Q10. An engineer used the agent yesterday to analyze a legacy authentication module, identifying two distinct refactoring approaches: extracting a microservice versus refactoring in-place. Today, they want to explore both approaches in depth–having the agent propose specific code changes for each–before deciding which to implement.

What's the most effective way to structure this exploration?

**A. [✔]** Use fork_session to create two branches from yesterday's analysis, exploring one approach in each fork.
> fork_session allows creating two branches from the same analysis point, each branch exploring a different approach without affecting each other, while keeping the entire context from the previous session intact.

**B.** Resume yesterday's session to explore the first approach, then start a new session for the second, manually recreating the original context.
> Resuming without explicitly incorporating the new changes risks carrying stale assumptions forward into the next step.

**C.** Start two fresh sessions, manually providing a summary of yesterday's analysis findings to establish context.
> Fresh sessions lose the advantage of the accumulated context you already have and create unnecessary rework.

**D.** Resume yesterday's session and explore both approaches sequentially within the same conversation thread.
> Resuming without explicitly incorporating the new changes risks carrying stale assumptions forward into the next step.

---

## Q11. Your agent has analyzed a complex service module–reading 23 source files, tracing request flows, and identifying error handling patterns. A developer wants to compare two testing strategies before committing to one: end-to-end tests with mocked external services vs. snapshot tests capturing expected outputs. They need to independently develop both approaches to evaluate trade-offs.

How should you manage the sessions?

**A.** Export the analysis session's key findings to a file, then create two new sessions that reference this file.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B.** Start two fresh sessions, having each re-read the relevant source files before beginning.
> Starting over throws away useful context that the scenario is trying to preserve, so it adds cost without solving the underlying problem.

**C.** Continue in the original session, developing end-to-end tests first, then snapshot tests sequentially.
> Handling both paths sequentially misses the point of keeping the branches separate and makes comparison or independent exploration harder.

**D. [✔]** Resume the analysis session with fork_session enabled, creating a separate branch for each testing strategy.
> fork_session allows creating two branches from the same analysis point, each branch develops an independent testing strategy without affecting each other, while keeping the entire context from the analysis session intact.

---

## Q12. Your codebase exploration tool stores session IDs to allow engineers to continue investigations across work sessions. An engineer spent an hour yesterday analyzing a legacy authentication module, building context about its architecture and dependencies. They want to continue today. The session ID is valid, but version control shows 3 of the 12 files the agent previously read were modified overnight by a teammate's merge.

What approach best balances efficiency and accuracy?

**A.** Resume the session without informing the agent about the changed files
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B.** Resume the session and immediately have the agent re-read all 12 previously analyzed files
> Starting over throws away useful context that the scenario is trying to preserve, so it adds cost without solving the underlying problem.

**C.** Start a fresh session to ensure the agent works with current codebase state without stale assumptions
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**D. [✔]** Resume the session and inform the agent which specific files changed for targeted re-analysis
> Resume session + notification of changed files is the most balanced way: keep the context of the 9 files unchanged (avoid costly re-reads), and update the agent about new changes to ensure accuracy.

---

## Q13. An engineer asks the agent to understand how the caching layer works before adding a new cache invalidation trigger. After initial Grep searches, the agent has identified that caching logic spans 15 files including decorators, middleware, and service classes (~8,000 lines total).

What's the most effective next step for building understanding while managing context constraints?

**A. [✔]** Analyze imports and class hierarchies to identify the base cache class, Read that file to understand the interface, then trace specific invalidation implementations.
> Starting from the class hierarchy to find the base cache class, reading the interface, then trace implementations is the most effective way. Avoid reading all 15 files (too much context) or just searching for patterns (lacking architectural context).

**B.** Use Grep to search for "invalidate" and "expire" patterns across all files, then Read only those specific line ranges with minimal surrounding context.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**C.** Use Glob to find files matching common caching patterns (cache.py, caching/), prioritize the largest files by reading them first, then check smaller files for gaps.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**D.** Use the Read tool to sequentially load all 15 files, building complete understanding across the full caching implementation.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q14. An engineer who just joined the team asks the agent to help them understand the authentication and authorization architecture before making security improvements. The codebase has 800+ files across multiple services.

What exploration strategy will most effectively build understanding, given Claude built-in tools and context limits?

**A.** Read any CLAUDE.md and README files first, then ask the engineer to specify which 10-15 files are most important for understanding the auth system.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B. [✔]** Use Grep to find authentication entry points, read those files, then follow imports and function calls to map the auth flow incrementally.
> With a codebase of 800+ files, incremental exploration from entry points and by imports is the most effective way to build structured understanding without being overwhelmed by context. Reading all related files (B) would consume too much context.

**C.** Launch parallel subagents to explore different services simultaneously, then synthesize their findings into an architectural overview.
> This adds coordination overhead and is not justified unless the work is clearly separable into independent subtasks.

**D.** Read all files containing "auth", "login", "permission", or "token" in their content or filename.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q15. After integrating a local MCP server providing code analysis tools (analyze_dependencies, find_dead_code, calculate_complexity), you notice the agent continues to use Grep to inspect dependencies even when users explicitly ask about "code dependencies". Tool definitions reveal: analyze_dependencies returns a dependency graph by analyzing imports.

What's the most effective approach to improve the agent's selection of MCP tools?

**A.** Add routing questions to the system prompt specifying that dependency-related questions should use MCP tools rather than Grep.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**B.** Split analyze_dependencies into granular tools: list_imports, detect_transitive_deps, identify_circular_deps to avoid overlap with Grep.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**C. [✔]** Expand MCP tool descriptions and outputs–e.g., "Builds dependency graph with list_imports, direct_circular_deps"–to clearly distinguish dependencies and cycle analysis from Grep.
> Agents do not use MCP tools because the tool descriptions are not detailed enough to distinguish when to use them versus Grep. Expand descriptions with specific output examples to help agents understand and choose the right tool.

**D.** Remove Grep from the available tools to eliminate functional overlap.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

---

## Q16. Your extraction pipeline processes contracts that frequently include amendments. When a contract contains both original terms and later amendments (e.g., original clause specifies "30-day payment terms" while Amendment 1 changes this to "45 days"), the model inconsistently extracts one value or the other with no indication of which applies.

What's the most effective approach to improve extraction accuracy for documents with amendments?

**A.** Implement post-extraction validation using pattern matching to detect amendments and flag those extractions for manual review.
> This defers the problem rather than solving the system behavior that caused it.

**B.** Add prompt instructions to always extract the most recent amendment value and ignore superseded original terms.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C. [✔]** Redesign the schema so amended fields capture multiple values, each with source location and effective date.
> When a document has both original terms and amendments, the schema should capture both values ​​along with effective date and source location. This preserves complete information and allows downstream systems to decide for themselves which values ​​to apply.

**D.** Preprocess documents with a classifier that identifies and removes superseded sections before the main extraction step.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q17. After deployment, you find that 12% of extractions contain semantic errors that pass JSON schema validation (e.g., a duration like "30 minutes" incorrectly placed in an ingredient quantity field). Human reviewers have capacity to check only 20% of extractions.

Which approach most effectively allocates reviewer attention?

**A.** Prioritize review of all extractions where required fields are empty or explicitly marked as not found.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**B.** Randomly sample 20% of extractions for review, using corrections to track accuracy and identify error patterns.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**C. [✔]** Have the model output field-level confidence scores, then calibrate review thresholds using a labeled validation set.
> Semantic errors are difficult to detect through schema validation. To optimize 20% reviewer capacity, model output field-level confidence scores and then use labeled validation set to find the optimal threshold, focusing review on extractions with low confidence.

**D.** Review all extractions from documents with formatting anomalies such as unusual layouts or mixed content types.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

---

## Q18. Your extraction pipeline processes invoices and extracts line items, tax amounts, and grand totals. You discover that 8% of documents have extracted line item amounts that don't sum to the extracted grand total—the downstream accounting system has been detecting mismatches.

What's the most effective improvement?

**A.** Extract line items and totals independently, then use a separate validation model to reconcile discrepancies.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Implement post-processing that automatically adjusts line item amounts when the extracted total doesn't match the sum.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Add a calculated_total field where the model extracts line items independently, then validate totals alongside a is_total_consistent boolean flag for human review when values differ.
> Add the calculated_total field so the model can self-validate by calculating the total from line items and comparing with the grand total, combined with a boolean flag to flag cases that need review. This method detects mismatches right in the extraction step.

**D.** Add few-shot examples to the system prompt where extracted line items correctly sum to demonstrate the desired extraction behavior.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

---

## Q19. Your pipeline uses a tool called extract_metadata with a JSON schema for paper details. During testing, the agent sometimes fails to call extract_metadata because it wants to provide direct answers.

What's the most reliable way to ensure metadata extraction always happens first?

**A.** Set tool_choice to "auto" and reorder the tool definitions placing extract_metadata first since Claude prioritizes earlier-listed tools.
> This still leaves the critical decision to model discretion, which is exactly what the scenario says is failing.

**B.** Set tool_choice to "auto" in the API call, combined with tools so that Claude always prioritizes metadata before any other tool calls.
> Leaving the choice on auto still keeps the critical decision in the same place that is already failing.

**C. [✔]** Set tool_choice to type "tool", name "extract_metadata" and process the enrichment requests in subsequent turns after receiving the extracted metadata.
> Using tool_choice with type "tool" and name "extract_metadata" forces Claude to call the correct tool first. After receiving metadata, enrichment requests are processed in subsequent turns. This is the only way that is 100% guaranteed.

**D.** Set tool_choice to type "any" so Claude must use a tool, combined with system prompt instructions to call extract_metadata first.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

---

## Q20. After your daily batch of 10,000 documents completes, 300 documents (3%) failed with "context_length_exceeded" errors. The results file identifies each failure by custom_id.

What's the most cost-effective approach to process these failures?

**A. [✔]** Resubmit only the 300 failed documents after chunking them into smaller pieces, then combine the partial extractions
> context_length_exceeded is an error because the input is too long, not the output. Just resubmit 300 failed documents after chunking them into smaller pieces. No need to reprocess all 10,000 documents or increase max_tokens.

**B.** Reprocess the entire batch with prompt caching enabled to reduce the cost of retrying requests with identical system prompts
> This is incorrect because retrying by itself does not resolve the underlying cause unless the failure is clearly transient.

**C.** Increase the max_tokens parameter for the 300 failed documents and resubmit them in a new batch
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**D.** Resubmit the entire 10,000 document batch using a model tier with a larger context window
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

---

## Q21. Your extraction system parses e-commerce product descriptions to extract specifications like dimensions, weight, and materials into JSON. Despite having a well-defined schema, the model inconsistently extracts the "materials" field–sometimes returning "cotton blend", other times "Cotton/Polyester mix", and occasionally omitting the field when material information is clearly present in the source.

What's the most effective way to improve extraction consistency?

**A.** Switch to a more capable model tier since inconsistent extraction indicates insufficient model capability
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**B.** Make the "materials" field required instead of optional in the schema to force the model to always extract a value
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**C.** Set temperature to 0 to eliminate randomness and ensure deterministic outputs
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**D. [✔]** Add few-shot examples showing 2-3 complete input-output pairs with standardized material description formats
> Inconsistency in extraction is often due to the lack of specific examples of standard formats. Few-shot examples with standardized material descriptions teach the model to format output properly, more effectively than setting temperature=0 or making field required.

---

## Q22. Your system extracts event metadata (date, location, organizer, attendee_count) from news articles using a JSON schema with all nullable fields. During evaluation, you observe the model frequently generates plausible but incorrect values for fields not mentioned in the article–for example, outputting "500" for attendee_count when the source contains no attendance information.

What's the most effective way to reduce these false extractions?

**A. [✔]** Add prompt instructions to return null for any field where information is not directly stated in the source.
> Model hallucinating probable values ​​for fields are not present in the source due to lack of clear 'no information' instructions. Adding explicit instruction 'return null if the information is not directly in the source' directly solves the problem.

**B.** Upgrade to a more capable model tier with improved instruction-following to reduce hallucination tendencies.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**C.** Make all schema fields required (non-nullable) with strict validation rules to ensure the model only outputs verifiable data.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**D.** Add a post-processing step using a second LLM call to verify each extracted value exists in the source document.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

---

## Q23. After implementing tool use with strict schema definitions, JSON syntax errors are eliminated, but 5% of extractions still have valid JSON with empty arrays or null values for required fields like citations and methodology. Spot-checking reveals that source documents contain this information, but in varied formats–inline citations vs. bibliographies, methodology sections vs. details embedded in introductions.

What's the most effective way to address these failures?

**A. [✔]** Add few-shot examples demonstrating extractions from documents with varied structures–showing how to identify citations in different formats and locate methodology details across section types.
> Since the same information appears in many different formats (inline vs bibliography, section vs embedded), these few-shot examples showing how to identify and extract from these formats are the most effective way to improve extraction.

**B.** Modify your schema to make citations and methodology optional, and flag incomplete records for manual review rather than failing validation.
> Manual review can be useful as a fallback, but it does not solve the system behavior that the question is asking you to improve.

**C.** Implement retry logic that re-sends requests when validation detects empty required fields.
> This is incorrect because retrying by itself does not resolve the underlying cause unless the failure is clearly transient.

**D.** Build a regex-based post-processing layer that scans source documents for citation patterns and methodology keywords, populating empty fields when the model fails to extract.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

---

## Q24. Your extraction system implements automatic retries when validation fails. On each retry, the specific validation error is appended to the prompt. This retry-with-error-feedback approach resolves most failures within 2-3 attempts

For which failure pattern would additional retries be LEAST effective?

**A.** The model extracts citation counts as locale-formatted strings ("1,234") when the schema requires integers
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B.** The model extracts dates as ISO 8601 datetime strings ("2023-03-15T00:00:00Z") when the schema requires only the date portion (YYYY-MM-DD)
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C. [✔]** The model extracts "et al." for co-authors when the full list exists only in an external document not in the input
> No amount of retrying teaches the model information that isn't in the input. Retry-with-error-feedback only fixes mistakes the model could have gotten right from the source.

**D.** The model extracts keywords as a nested object organized by category when the schema requires a flat array of strings
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

---

## Q25. Your extraction pipeline processes restaurant menus and must output structured JSON with fields for item names, descriptions, prices, and dietary tags. Some menus use inconsistent formatting–prices as "$12" vs "12.00", dietary info as icons vs text.

What's the most reliable approach?

**A.** Use separate extraction calls for each field to ensure consistent handling of each type.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**B. [✔]** Define a strict output schema and include format normalization rules in your prompt.
> For menus with inconsistent formatting, combining strict output schema (structure) with normalization rules right in the prompt (for example: 'prices as float without currency symbol') normalize right in the extraction step, is the most effective and simple.

**C.** Extract data as-is and normalize formats in post-processing code after Claude returns.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**D.** Request multiple extraction attempts per document and select the most common format.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

---

## Q26. Your extraction uses tool use with a JSON schema where property_type is defined as an enum: ['house', 'apartment', 'condo', 'townhouse']. After deployment, 8% of extractions fail schema validation. Investigation reveals listings mention many uncommon property types –"studio", "loft", "duplex", "mobile home", "tiny house", "converted warehouse"–and new types continue appearing regularly.

What's the most effective long-term solution?

**A.** Continuously expand the enum to include newly observed property types and add monitoring for additional edge cases.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**B.** Add few-shot examples to your prompt demonstrating how to map unexpected property types to the closest existing enum value.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**C.** Change property_type from an enum to a free-form string and implement a normalization step in post-processing.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**D. [✔]** Add an "other" value to your enum with a separate property_type_detail string field for specifics when "other" is selected.
> Because new property types constantly appear, hard enums will always be outdated. Adding 'other' value with its own property_type_detail field allows handling all current and future edge cases without constantly updating the enum.

---

## Q27. Your system has been operating with 100% human review for 3 months. Analysis shows that extractions with model confidence >90% have 97% accuracy overall. To reduce reviewer workload, you plan to automate high-confidence extractions

Before deploying, what validation step is most critical?

**A.** Run a two-week pilot routing 25% of high-confidence extractions directly to downstream systems and monitor error reports.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Compare accuracy at different confidence thresholds (85%, 90%, 95%) to find the optimal cutoff that maximizes automation while minimizing errors.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Analyze accuracy by document type and field to verify high-confidence extractions perform consistently across all segments, not just in aggregate.
> Aggregate accuracy hides segment failures — one document type could be 70% while others are 99%. Auto-routing by overall number alone risks systemic errors in the weak segments.

**D.** Verify that 97% accuracy meets requirements for all downstream systems that consume the extracted data.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q28. Documents arrive continuously throughout business hours and need structured data extracted. To reduce costs, you want to use the Message Batches API (50% discount, up-to-24-hour processing window). Your SLA specifies that extraction results must be available within 30 hours of document arrival with 99.9% reliability.

Which batching strategy is most appropriate?

**A. [✔]** Submit batches every 4 hours containing documents from that window
> Submitting batches every 4 hours ensures that in the worst case, documents wait a maximum of 4 hours + 24 hours of processing = 28 hours < 30 hours SLA. Submitting every 6 hours may violate the SLA (6 + 24 = 30 hours without a safety buffer).

**B.** Submit batches every 6 hours containing documents from that window
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Use the real-time API for all documents instead of batch processing
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Submit a single batch at end of day containing all documents from that day
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q29. Your schema includes a skills: string[] field. Production monitoring reveals three consistency issues: (1) compound phrases like "Python and SQL" are sometimes kept as one entry, sometimes split; (2) implied but unstated skills occasionally appear in extractions; (3) similar documents produce wildly different array lengths (5-10 vs 40+ entries). Your prompt currently says "Extract all skills mentioned."

What's the most effective improvement?

**A.** Add constraints: "Extract 10-20 skills maximum, one skill per entry, only explicitly named skills."
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**B.** Add post-extraction normalization that maps skills to a canonical taxonomy and deduplicates similar entries.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**C.** Enrich the schema to {skill: string, confidence: float, source_quote: string[]} to capture extraction metadata.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**D. [✔]** Add few-shot examples demonstrating compound phrase handling, explicit mention criteria, and appropriate entry granularity.
> The three problems (compound phrases, implied skills, length inconsistency) all stem from the lack of specific examples of expected behavior. Few-shot examples demonstrating compound phrase handling, explicit mention criteria, and granularity address all three issues directly.

---

## Q30. Your extraction system processes two document types: standard monthly reports (archived after processing) and urgent exception reports (must trigger business alerts within 30 minutes of receipt). Both use the same JSON schema. You want to minimize API costs while meeting latency requirements.

How should you architect the processing pipeline?

**A.** Queue all documents and submit hourly batches, flagging urgent documents for expedited handling when batch results return.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**B.** Submit all documents to the real-time Messages API to ensure consistent processing latency across document types.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**C.** Submit all documents to the Batch API with custom_ids for tracking. When results arrive, immediately process urgent documents and trigger delayed alerts for exceptions.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**D. [✔]** Route standard reports to the Batch API for 50% cost savings, and route urgent exception reports to the real-time Messages API.
> Standard reports (archived) conforms to the Batch API to save 50% on costs. Urgent exception reports need to trigger alerts within 30 minutes so must use the real-time Messages API. This is the optimal architecture for both cost and latency

---

## Q31. The document analysis agent has a single analyze_document tool that takes a document and a free-text instruction parameter. During evaluation, requests like "extract the key financial metrics" often return narrative summaries, while "summarize the methodology" sometimes returns raw data tables. The synthesis agent reports that 35% of analysis results require re-requests with clarified instructions.

What's the most effective way to improve reliability?

**A.** Have the coordinator pre-classify each analysis request before passing instructions to the document analysis agent.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B.** Enhance the tool description with detailed examples showing how different instruction phrasings should map to different output formats.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**C.** Keep the single tool but add an analysis_type enum parameter requiring explicit selection between extraction, summarization, and verification modes.
> Collapsing everything into one path reduces precision and usually makes the system harder to control, not easier.

**D. [✔]** Split the generic tool into purpose-specific tools– extract_data_points, summarize_content, verify_claim_against_source –each with defined input/output contracts.
> Generic analyze_document with free-text instructions leads to ambiguous and inconsistent outputs. Splitting into specialized tools with defined input/output contracts completely eliminates ambiguity, ensuring the agent always receives the correct output format.

---

## Q32. The coordinator agent has AgentFunctions configured for all four specialized subagents, each with appropriate descriptions and restrictions. During testing, you find the coordinator sometimes fails to delegate—it writes "I'll ask the web search agent to find sources" without actually invoking it.

What is the most likely cause?

**A. [✔]** The coordinator's allowed Tools configuration doesn't include "Task", so while it can describe delegation, it cannot actually invoke the tool required to spawn subagents.
> The coordinator can describe delegation (generating text), but cannot actually invoke subagents because the 'Task' tool is not in the allowed tools configuration. This is a common configuration error in multi-agent setup.

**B.** Subagent context limit descriptions from the coordinator don't provide enough context; you need to configure explicit context content between coordinator and tool descriptions.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**C.** The coordinator's max_tokens setting is too low, causing the Task tool invocation to be truncated before the subagent parameter can be specified.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**D.** The AgentFunctions are configured correctly, but the coordinator's system prompt includes a statement that prevents it from knowing the available subagent types.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

---

## Q33. When researching "renewable energy adoption," the web search agent returns recent statistics (2024: 35% adoption) while the document analysis agent extracts data from internal reports (2022: 18% adoption). The synthesis agent incorrectly flags these as contradictory sources rather than recognizing the data shows growth over time.

What change would best enable the synthesis agent to correctly interpret such temporal differences?

**A.** Add a conflict resolution agent that automatically discards older data when newer data exists for the same metric.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B. [✔]** Require subagents to include publication or data collection dates in their structured outputs.
> The synthesis agent misreads the data because it never sees the dates. Making each data point carry its own timestamp in the structured output lets synthesis reason about trends instead of contradictions.

**C.** Instruct the synthesis agent to always treat the most recent data as authoritative and place older findings in a separate historical appendix.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Configure the web search agent to only return results from the past 6 months.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q34. Your multi-agent research pipeline crashed after processing 12 of 28 documents. The web search agent had identified relevant sources, the document analysis agent had partially completed extraction, and the synthesizer had begun pattern identification.
You need to resume processing without repeating work or losing fidelity of prior findings.

What state management approach best balances information fidelity with context efficiency when restoring agent state?

**A.** Have each agent maintain its own persistent state file and reload it independently at the start of each session.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B.** Persist the coordinator's conversation log containing all task delegations and responses, providing this to agents when resuming.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**C. [✔]** Have each agent persist a structured report to a known location. On resume, the coordinator loads the reports and injects relevant state into agent prompts.
> Structured reports persist to known locations allowing the coordinator to load and inject state into agent prompts when resuming. This is more efficient than raw conversation logs (too verbose) or vector stores (more complicated than necessary).

**D.** Index all agent outputs in a shared vector store. When resuming, each agent queries the store using semantic search to retrieve relevant prior findings.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q35. Production reviews reveal inconsistent handling of uncertainty in final reports. Sometimes confidence calibrations are synthesized into standardized uncertainty expressions, while other times results produce vague estimates without clear methodology.

Which system-level improvement best addresses this inconsistency?

**A.** Implement a confidence calibration layer where synthesis agent normalizes uncertainty expressions into standardized probability representations (0.0-1.0), then weights their calibrated confidence.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Configure subagents to only report findings with sufficient coverage breadth, source diversity, and quality criteria before passing results to the synthesis agent.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Add a verification subagent that cross-references findings across sources, only accepting synthesis corroborated by at least two independent sources.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D. [✔]** Instruct the synthesis agent to use explicit sections separating confirmed findings from contested analysis, preserving original source characterizations.
> The report structure clearly separates confirmed findings from those that are controversial, while preserving the original context – this is a way to ensure balance and accuracy without being too hedged in any case.

---

## Q36. The coordinator provides detailed step-by-step instructions to the web search subagent, specifying exact search queries, source quality criteria (coverage breadth, source diversity), and content type classifications. The coordinator sometimes encounters challenges where instructions fail when the subagent encounters unexpected situations.

What's the most effective way to improve subagent adaptability?

**A.** Add explicit fallback directives to the detailed instructions: "if specified searches fail, attempt alternative queries before reporting failure."
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B.** Implement a task classification step where the coordinator categorizes requests as "analytical" vs "exploratory" and uses different instruction sets for each category.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**C.** Remove procedural detail entirely, delegating with simple goals like "research it thoroughly" and relying on the subagent's general capabilities.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**D. [✔]** Specify research goals and quality criteria (coverage breadth, source diversity, content type) rather than procedural instructions, letting the subagent determine execution.
> Step-by-step instructions are too rigid, making the subagent unable to adapt when encountering unexpected situations. Specifying goals and quality criteria instead allows the subagent to use judgment to handle unforeseen situations.

---

## Q37. A user is expanding the research system beyond its single web search agent by adding specialized data sources. They add a financial API agent that returns structured JSON with revenue, margins, and growth rates; a news monitoring agent that returns prose summaries of recent developments; and a patent analysis agent that returns structured lists of technology areas. The synthesis agent combines these into executive briefings. Currently, it converts everything to bullet points, causing financial comparisons to lose tabular clarity and news summaries to lose narrative flow.

What change would most improve briefing quality?

**A.** Add a format conversion layer between subagents and synthesis that transforms all outputs to a common intermediate representation.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**B.** Standardize all subagent outputs to JSON with fields for claim, evidence, source, and confidence.
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**C. [✔]** Update the synthesis agent to render each content type appropriately–financial data as tables, news as prose.
> The problem is that the synthesis agent converts everything to bullet points. The most direct solution is to update the synthesis agent to render each content type properly: financial data → tables, news → prose. No need to add layers or standardize outputs.

**D.** Standardize all subagent outputs to prose summaries with inline citations.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

---

## Q38. The web search agent has gathered several relevant sources for a research topic. The document analysis agent now needs to examine these sources.

How does information typically flow between these two specialized subagents?

**A.** Both agents access a shared memory store where the web search agent writes findings and the document analysis agent reads them.
> This adds infrastructure but does not directly solve the failure mode described in the question.

**B.** The agents communicate through an event-driven message queue, with the document analysis agent subscribing to web search completion events.
> That adds infrastructure or indirection, but the question is really about choosing a simpler coordination pattern that fits the current workflow.

**C.** The web search agent directly invokes the document analysis agent, passing the discovered sources as parameters.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**D. [✔]** The coordinator agent receives the web search agent's output and includes relevant findings in the prompt when invoking the document analysis agent.
> In multi-agent architecture with coordinator, information flows through the coordinator: the web search agent returns output to the coordinator, the coordinator includes relevant findings in the prompt when invoking the document analysis agent. Subagents do not directly communicate with each other.

---

## Q39. After the web search agent and document analysis agent complete their tasks, the coordinator invokes the synthesis agent. However, the synthesis agent responds that it cannot complete the task because no research findings were provided.

What is the most likely cause of this issue?

**A.** The subagents need to share a single API connection to enable automatic context sharing between invocations.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**B.** The synthesis agent needs tools that can fetch results directly from the other agents' conversation histories.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**C. [✔]** The coordinator did not include the outputs from the previous agents in the synthesis agent's prompt.
> Subagents do not automatically share context. The coordinator must proactively include outputs from previous agents into the prompt when invoking the synthesis agent. This is the most common error in multi-agent orchestration.

**D.** The synthesis agent's context window is not large enough to hold the combined outputs from both previous agents.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

---

## Q40. In production, final reports frequently contain claims without proper source attribution. Investigation shows that while the web search and document analysis agents correctly attach citations to their outputs, the synthesis agent loses track of which sources support which conclusions when combining findings.

What's the most effective architectural change?

**A.** Maintain complete transcripts of all subagent interactions and add a citation-resolution agent to analyze logs and determine attributions before report generation.
> Dumping the full transcript adds noise and makes it harder for the next actor to find the key facts quickly.

**B. [✔]** Require all subagents to output structured claim-source mappings that the synthesis agent must preserve and merge when combining findings from multiple sources.
> The failure is information loss at the synthesis stage, so the fix is to carry attribution as structured data end-to-end: subagents emit explicit claim-source mappings and the synthesis agent is required to preserve and merge them. This matches Anthropic's multi-agent best practice of structured outputs over fragile text-prefix conventions (A), costly post-hoc log analysis (B), or unreliable semantic-similarity reconstruction (D).

**C.** Add a verification step where the report generator uses semantic similarity matching against original sources to reconstruct which claims came from which documents.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Have the coordinator inject source identifier prefixes into text before each handoff, then parse these prefixes at report generation to reconstruct citations.
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

---

## Q41. Production monitoring shows that follow-up queries like "summarize what we learned about market trends" consistently take 40+ seconds. Investigation reveals the coordinator spawns the synthesis subagent for each summarization request, passing 80K+ tokens of accumulated findings. The coordinator already has these findings in its context from orchestrating the research.

What's the most effective way to improve response time for these follow-up summaries?

**A.** Pre-generate and cache summaries at multiple granularities whenever new findings accumulate.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B.** Spawn the synthesis subagent with reduced context and have it request specific findings from the coordinator on-demand.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**C. [✔]** Have the coordinator handle straightforward summarization requests directly using its existing context, reserving subagent spawning for complex analysis.
> The coordinator already has findings in context from the orchestration process. Spawn synthesis subagent just to summarize is overkill (80K+ token transfer overhead). It is simply the most efficient way for the coordinator to handle summary requests themselves.

**D.** Enable prompt caching on the synthesis subagent to reduce the overhead of repeatedly transferring the same research findings.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

---

## Q42. After the web search agent finds 25 sources (120K tokens of raw content), the document analysis agent extracts key insights (15K tokens), and the synthesis agent produces a coherent narrative draft (3K tokens), the coordinator must pass context to the report generation agent for the final output with proper source citations.

What context-passing strategy provides the best balance of completeness and efficiency?

**A.** Pass only the synthesis draft and have a separate post-processing pipeline match claims to sources and insert citations after the report is generated.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B.** Pass the full accumulated context from all prior agents.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**C. [✔]** Pass the synthesis draft along with a structured source index that maps key claims to their source URLs and relevant excerpts.
> Pass synthesis draft (3K tokens) + source index mapping claims to URLs/excerpts provides enough information for the report generator without transferring the entire 150K+ tokens raw content. Source index ensures accurate citations.

**D.** Pass a condensed summary of all prior stages that preserves the main findings and attributes them to sources by name only.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q43. When analyzing complex legal cases that cite multiple precedents, the document analysis subagent processes each sequentially. A landmark case citing 12 precedents takes over 3 minutes to analyze completely.

What's the most effective way to reduce this latency while preserving the coordinator's ability to monitor and debug the system?

**A. [✔]** Have the coordinator spawn parallel document analysis subagents, each handling a subset of precedents, then aggregate results before synthesis.
> Anthropic's recommended multi-agent design is the orchestrator-worker pattern with a flat hierarchy: the coordinator itself spawns parallel subagents and aggregates their results, which cuts latency through parallelism while keeping all spawning, monitoring, and debugging centralized in one place. Options B and C create nested/recursive agent hierarchies that severely degrade observability and debuggability, and D introduces asynchronous queue infrastructure that decouples work from the coordinator's direct visibility.

**B.** Enable the document analysis subagent to spawn its own specialized subagents dynamically when it encounters cases with many citations.
> This adds coordination overhead and is not justified unless the work is clearly separable into independent subtasks.

**C.** Implement a message queue where precedent analysis tasks are processed asynchronously by a pool of worker agents.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**D.** Create a recursive agent hierarchy where analysis agents subdivide work among child agents until reaching single-precedent granularity.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

---

## Q44. In production, you're distributing complex queries to specialized subagents. The query distribution is uneven and evolving as users discover new applications.

What's the most effective approach to optimize for query complexity?

**A. [✔]** Create a fast-track path for factual questions that bypasses subagents entirely, routing only analytical queries through the complete pipeline.
> For distribution queries that are mostly factual/simple, create fast-track path bypass subagents for simple factual questions, only route analytical queries through the full pipeline. This method reduces latency and cost for the majority of queries.

**B.** Train a query complexity classifier based on labeled historical data to predict optimal subagent combination.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**C.** Implement pattern-based routing that categorizes queries based on factual vs analytical patterns and maps each to a predefined subagent combination.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**D.** Have the coordinator analyze each query dynamically and selectively route subagents based on the query's complexity and routing characteristics.
> This adds coordination overhead and is not justified unless the work is clearly separable into independent subtasks.

---

## Q45. The synthesis agent receives summarized findings from the web search and document analysis agents, then passes a consolidated summary to the report generator. During testing, you discover the generated reports make factual claims without proper citations–the report generator cannot attribute statements to their original sources because that metadata was lost during the summarization steps.

What's the most effective approach to ensure proper source attribution in the final reports?

**A.** Skip summarization and pass full raw outputs from web search and document analysis directly to the report generator.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Instruct the synthesis agent to embed source references inline within its summary text using a consistent citation format.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Have each agent output structured data separating content summaries from source metadata (URLs, document names, page numbers).
> Instead of fixing attribution after loss, each agent needs to output structured data with separate content summaries and source metadata (URLs, document names, page numbers). This ensures metadata is not lost through summarization steps.

**D.** Have the report generator query the web search agent to re-locate sources for claims in the final report.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q46. When implementing your lookup_order MCP tool, the backend sometimes returns errors (e.g., "Order not found" or temporary database failures).

What is the correct pattern for communicating these errors back to the agent?

**A. [✔]** Return the error message in the tool result content with the isError flag set to true
> MCP's designed pattern: put the error text in the content field and mark isError=true. Claude sees both the failure flag and a readable message to reason about.

**B.** Return a success response with a "status" field indicating the error type
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C.** Log the error server-side and return an empty result to avoid confusing the model
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**D.** Throw an exception from the tool handler so the agent framework can catch and log it
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

---

## Q47. After investigating a billing dispute over 25+ turns, you've identified that duplicate charges occurred due to a payment gateway timeout triggering retry logic. The required refund ($847) exceeds your $500 authorization limit. You need to call escalate_to_human, and the human agent won't have access to your conversation transcript.

What context should you pass to enable effective resolution?

**A.** Your diagnosis and the refund amount only.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B.** The customer's original complaint verbatim plus the tool result excerpts showing duplicate transactions.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C. [✔]** A structured summary: customer ID, root cause, refund amount, and recommended action.
> Human agents need enough information to resolve quickly, but do not need the entire transcript. Structured summary with customer ID, root cause, refund amount and recommended action provides exactly what is needed in a concise and actionable way.

**D.** The complete conversation transcript with all tool results.
> Dumping the full transcript adds noise and makes it harder for the next actor to find the key facts quickly.

---

## Q48. Your agent has called lookup_order multiple times while investigating a customer's return requests. Each response includes 40+ fields (items, shipping details, payment info, status history). Tool outputs now represent the majority of the conversation's context. The customer mentions two more orders they want to discuss.

What's the most effective approach before making additional lookups?

**A. [✔]** Extract only return-relevant fields (items, purchase date, return window, status) from each existing order response, removing verbose details
> When tool outputs take up most of the context, you need to trim down to only keep the return-relevant fields (items, purchase date, return window, status) before adding lookups. Frees the context window without losing important information.

**B.** Have the model generate a natural language summary of each order's key details, replacing structured responses with prose descriptions
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**C.** Proceed with additional lookups without modifying the existing tool output context
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**D.** Move all tool responses to a vector database with semantic indexing, retrieving relevant portions as the conversation continues
> That adds infrastructure or indirection, but the question is really about choosing a simpler coordination pattern that fits the current workflow.

---

## Q49. A customer sends: "This is frustrating. I've explained my issue twice and nothing is being resolved. I want to talk to a real person NOW." The agent has not yet called any tools to investigate their account.

What should the agent do?

**A.** Immediately call escalate_to_human with the conversation history.
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

**B. [✔]** Acknowledge the frustration and ask one targeted question to understand the specific issue before escalating.
> The customer says 'twice' but you don't have context yet. An empathetic question, intended to give you the opportunity to resolve it the first time without incurring frustration or delaying a potential handoff.

**C.** Briefly explain what the agent can help with and offer to resolve the issue quickly, escalating only if the customer repeats their request.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** First call get_customer and lookup_order to gather account context, then escalate to a human agent.
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

---

## Q50. You're implementing the escalation logic for when the agent should call escalate_to_human. Your team proposes four different approaches for triggering escalation.

Which approach will most reliably identify cases that genuinely require human intervention?

**A.** Implement sentiment analysis that monitors for frustration indicators (negative language, repeated questions, exclamation marks) and trigger escalation when the frustration score exceeds a configured threshold.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Build a rules engine that maps specific issue types, customer segments, and product categories to escalation decisions, removing the need for model judgment calls.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Instruct the agent to escalate when the customer requests a human, when the issue requires policy exceptions, or when the agent cannot make meaningful progress.
> Defining clear escalation conditions (customer requests human, policy exceptions needed, no meaningful progress) is the most comprehensive and flexible approach. Rules engine (D) is too rigid, sentiment analysis (C) is not reliable enough, fixed retry count (A) is too mechanical.

**D.** Configure the agent to escalate after three consecutive tool calls that fail to resolve the customer's stated issue, ensuring a reasonable attempt before involving a human.
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

---

## Q51. Your agent is handling a billing dispute. After calling get_customer and lookup_order, it identifies that the dispute involves a promotional pricing error requiring manager approval–beyond the agent's authorization level.

How should the workflow handle this mid-process escalation?

**A.** Call escalate_to_human passing only the customer's original message.
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

**B. [✔]** Compile a structured handoff with customer details, order info, and the identified issue before calling escalate_to_human.
> Mid-process escalation needs to provide enough context for the human agent. Compile structured handoff with customer details, order information and identified issue ensures the human agent has enough information to resolve without needing to re-investigate from the beginning.

**C.** Attempt the refund with process_refund anyway, escalating only if the system rejects the transaction.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**D.** Persist the complete conversation and tool response history to a database, then call escalate_to_human with a reference ID.
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

---

## Q52. During a billing dispute resolution, your agent successfully retrieves customer info via get_customer and order details via lookup_order, but when attempting to process the refund via process_refund, the tool returns a timeout error. The agent has enough information to explain the billing, confirm the refund eligibility, and verify refund eligibility, but cannot actually process the refund due to the backend failure.

What approach best balances first-contact resolution with appropriate error handling?

**A.** Confirm the refund will be processed and close the conversation, since the system has all necessary information to complete it automatically
> Leaving the choice on auto still keeps the critical decision in the same place that is already failing.

**B.** Escalate immediately to a human agent since the refund action cannot be completed
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

**C.** Implement automatic retries with exponential backoff for process_refund, keeping the conversation open until the refund is successfully processed
> This still leaves the critical decision to model discretion, which is exactly what the scenario says is failing.

**D. [✔]** Explain the billing, confirm refund eligibility, acknowledge the system issue preventing immediate processing, and offer escalation or retry later
> Deliver the partial value you can (explanation + eligibility), be honest about the failure, and let the customer choose between human escalation or a retry. Classic graceful degradation.

---

## Q53. Production logs reveal inconsistent error responses when lookup_order fails. The agent sometimes retries (wasting 3-4 turns) before concluding on the error. Your MCP tool currently returns only a plain text error message to Claude.

What's the most effective improvement?

**A.** Add few-shot examples to the system prompt showing how to distinguish retryable from non-retryable errors by parsing error message text.
> This is incorrect because retrying by itself does not resolve the underlying cause unless the failure is clearly transient.

**B. [✔]** Return structured error responses with retryable: false for business errors and a customer-friendly explanation for Claude to use.
> When the tool returns only plain text, the agent cannot distinguish transient vs permanent errors. Structured error response with retryable: false for business errors allows agents to know immediately that there is no need to retry, saving turns and improving customer experience.

**C.** Implement retry logic with exponential backoff in your MCP server for all errors, returning only successful results to the agent.
> Retrying only helps when the problem is transient; it does not fix a design or classification problem by itself.

**D.** Create an analyze_error MCP tool the agent calls to determine the error type before deciding how to handle it.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

---

## Q54. When the agent calls lookup_order and receives order details showing the item was purchased 45 days ago, how does the agentic loop determine whether to call process_refund or escalate_to_human next?

**A.** The agent executes the remaining steps in a tool sequence planned at the start of the request.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** The agent follows a pre-configured decision tree mapping order attributes to specific tool calls.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** The order details are added to the conversation and the model reasons about which action to take.
> In Claude's agentic loop, after the tool returns results, order details are added to the conversation context and the model reasons about the next action based on that information. There is no hardcoded decision tree or orchestration layer to automatically route.

**D.** The orchestration layer automatically routes to the next tool based on the order's status field.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q55. A customer writes: "I've been going back and forth on this return for days. I just want to speak to someone who can actually help me." The agent has confirmed via lookup_order that the return is straightforward–within policy and eligible for immediate processing.

What should the agent do?

**A. [✔]** Acknowledge frustration, inform them this is resolvable now, and offer to complete it or escalate
> Return eligible and can be processed immediately, but customer is frustrated. Agents should not decide to escalate (A) or process without asking (C). The best approach is to acknowledge frustration, inform that the issue can be resolved immediately, and let the customer choose.

**B.** Call escalate_to_human immediately to honor the customer's request
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

**C.** Ask what specifically hasn't worked in previous attempts before deciding whether to escalate or resolve automatically
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

**D.** Process the refund via process_refund to resolve the underlying issue, then inform them it's complete
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q56. Compliance requires that refunds exceeding $500 must automatically escalate to a human agent–this rule cannot be left to model discretion. Despite clear system prompt instructions, production logs show the agent occasionally processes high-value refunds directly (3% failure rate).

How should you achieve guaranteed compliance?

**A.** Strengthen the system prompt with emphatic language: "CRITICAL POLICY: Refunds over $500 MUST trigger human escalation. NEVER process these directly."
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B.** Modify the refund tool to return an error with message "Amount exceeds policy limit–please escalate" when threshold is exceeded.
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

**C. [✔]** Implement a hook to intercept tool calls; when the refund process amount exceeds $500, block it and invoke human escalation.
> When compliance is mandatory and cannot be left to model discretion, programmatic protection needs to be implemented at the infrastructure level. Hook intercept tool calls and block refund >$500 are guaranteed compliance, regardless of model behavior or prompt interpretation.

**D.** Add few-shot examples to the prompt showing correct escalation behavior at various refund amounts ($400, $500, $600).
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

---

## Q57. A customer raises three separate issues during one session: a refund inquiry (turns 1-15), a subscription question (turns 16-30), and a payment method update (turns 31-45). At turn 48, the customer asks "What happened with my refund?" The conversation is approaching context limits.

What strategy best maintains the agent's ability to address all issues throughout the session?

**A.** Extract and persist structured issue data (order IDs, amounts, statuses) into a separate context layer.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B.** Rely on MCP tools to re-fetch relevant information on demand when the customer references earlier issues.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**C.** Implement sliding window context that retains the most recent 30 turns.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**D. [✔]** Summarize earlier turns into a narrative description, preserving full message history only for the active issue.
> Progressive summarization compresses already resolved topics while keeping the thread active verbatim – this is the classic pattern for long multi-issue conversations approaching the context limit.

---

## Q58. The agent verifies customer identity through a multi-step process before resetting passwords. During testing, you notice that after the customer answers the third verification question, the agent asks them to provide their name again, as if the earlier exchange never happened.

What's the most likely cause of this behavior?

**A. [✔]** The conversation history isn't being passed in subsequent API requests.
> Claude has no inherent memory between API calls. If the agent asks again for the information provided, the most common reason is that the conversation history was not passed during subsequent API requests. Prompt instructions (A) or tool behavior (C) are not the main cause.

**B.** The prompt lacks instructions telling Claude to remember information across multiple exchanges.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** The verification tool is clearing the agent's internal state after each successful validation step.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Claude's memory retention is limited to two conversational turns by default, requiring explicit configuration to extend it.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q59. Your process_refund tool returns two types of errors: technical errors ("503 Service Unavailable", "Connection timeout") that are transient (5% of calls), and business errors ("Order exceeds 30-day return window", "Item already refunded") that are permanent (12% of calls). Monitoring shows the agent wastes 3-4 turns retrying business errors that can never succeed. Currently, both error types return only a plain text message to Claude.

What's the most effective way to reduce wasted retries while improving customer-facing response quality?

**A.** Add few-shot examples showing how to distinguish retryable from non-retryable errors by parsing error message text.
> This is incorrect because retrying by itself does not resolve the underlying cause unless the failure is clearly transient.

**B.** Add a check_refund_eligibility tool that must be called before process_refund to prevent business rule violations.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C.** Implement automatic retry logic at the tool level for technical errors only, passing business errors to Claude without retries.
> Leaving the choice on auto still keeps the critical decision in the same place that is already failing.

**D. [✔]** Return structured error responses with retryable: false for business errors and a customer-friendly explanation for Claude to use.
> Adding retryable: false flag to business errors allows Claude to know immediately without retry, and customer-friendly explanation to communicate with customers. Separating retry (technical) vs no-retry (business) logic at the tool level is the cleanest solution.

---

## Q60. A customer returns 4 hours after their initial session about the same billing dispute. The previous 32-turn session contains context: lookup_status_result messages containing "Status: Pending Refund" and significant tokens from prior lookup results. The agent needs to be prepared to answer the customer fully.

What approach most reliably handles returning customers?

**A.** Resume with state and configure the agent to automatically re-call all previous tool_results messages to ensure data freshness.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B. [✔]** Start a new session, inject a structured summary of the previous interaction (issue type, resolution steps, current status), then make fresh tool calls as needed.
> After 4 hours, cached data can become stale. Starting a new session with a structured summary of the previous interaction (issue type, steps taken, current status) provides the necessary context, while fresh tool calls ensure data accuracy.

**C.** Resume with the full conversation and add a system prompt instruction that instructs the agent to prioritize resolving the pending refund.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D.** Create a new session with a structured summary of the previous interaction (issue type, resolution steps, current status), then make fresh tool calls as needed.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q61. Your extraction pipeline processes invoices and extracts line items, subtotals, tax amounts, and grand totals. During evaluation, you discover that in 18% of extractions, the sum of extracted line item amounts doesn't match the extracted grand total—sometimes due to OCR errors in the source document, sometimes due to extraction mistakes by the model. Downstream accounting systems reject records with mismatched totals.

What's the most effective approach to improve extraction reliability?

**A.** Add few-shot examples demonstrating invoices where extracted line items sum correctly to the stated total, encouraging the model to produce mathematically consistent extractions.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**B.** Extract line items and totals independently, then use a separate validation model to reconcile discrepancies by determining which extracted values are most likely correct.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C.** Implement post-processing that automatically adjusts line item amounts proportionally when their sum doesn't match the stated total.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**D. [✔]** Add a "calculated_total" field where the model sums extracted line items alongside a "stated_total" field. Flag records for human review when values differ.
> Capturing both calculated_total and stated_total turns discrepancy into a first-class signal – uniformly detects both OCR errors and extraction mistakes, and routes only 18% mismatched records to human review. Auto-adjust and reconciliation model both silently fabricate/hide incorrect data for the accounting system.

---

## Q62. An engineer asks your agent to identify untested code paths in a legacy payment processing module spanning 45 files. After reading the first 8 source files, the agent's responses are becoming noticeably less accurate — it's forgetting previously discussed code patterns and hasn't yet located all test files or traced critical payment flows.

What's the most effective approach to complete this investigation?

**A.** Clear context with /clear, then selectively re-read only the most critical files discovered so far, writing key findings to a scratchpad file that persists between context resets.
> Starting over throws away useful context that the scenario is trying to preserve, so it adds cost without solving the underlying problem.

**B.** Switch to using Grep to search for specific function names instead of reading full files, reducing the content loaded into context for remaining exploration.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**C.** Document all current findings in a summary report, clear context completely, then use that report as the sole reference for continuing the investigation.
> A summary can help, but turning it into the only source of truth strips away detail that may still be needed for accurate follow-up work.

**D. [✔]** Spawn subagents to investigate specific questions (e.g., "find all test files for payment processing", "trace refund flow dependencies") while the main agent coordinates findings and preserves high-level understanding.
> The strongest approach is to delegate well-scoped investigations to subagents with fresh context while the main agent keeps the architectural overview. This lets the system continue deep exploration without overloading a single context window, and it preserves both detailed findings and high-level coordination.

---

## Q63. The coordinator agent has AgentDefinitions configured for all four specialized subagents, each with appropriate descriptions, prompts, and tool restrictions. During testing, you notice the coordinator correctly reasons about when to delegate — it generates messages like "I'll ask the web search agent to find sources on this topic" — but no subagent execution ever occurs. The coordinator then proceeds as if the delegation happened and continues with incomplete information. Logs show no errors.

What is the most likely cause?

**A.** Subagent context isolation means task descriptions from the coordinator don't automatically reach subagents; you need to configure explicit context forwarding in ClaudeAgentOptions.
> This still leaves the critical decision to model discretion, which is exactly what the scenario says is failing.

**B.** The coordinator's max_tokens setting is too low, causing the Task tool invocation to be truncated before the subagent type parameter can be specified.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C.** The AgentDefinitions are configured correctly, but the coordinator's system prompt doesn't explicitly list the available subagent types, preventing the model from knowing they can be invoked.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D. [✔]** The coordinator's allowedTools configuration doesn't include "Task", so while it can reason about delegation, it cannot invoke the tool required to spawn subagents.
> Without the Task tool in allowedTools, the coordinator can talk about delegating but has no way of actually calling the subagent – ​​true to the 'reasons about it, no execution, no errors' symptom.

---

## Q64. In production, you observe that simple fact-checking queries (e.g., "What year was the Paris Climate Agreement signed?") traverse all four subagents sequentially, consuming 40+ seconds and significant tokens per query. Complex comparative research benefits from the full pipeline. Your query distribution is diverse and evolving as users discover new applications.

What's the most effective approach to optimize for varying query complexity?

**A.** Implement pattern-based routing that categorizes queries by structure (single-fact vs. comparative vs. analytical) and maps each category to a predefined subagent combination.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**B.** Create a fast-path for factual questions that bypasses subagents entirely, routing all other queries through the complete pipeline to ensure research thoroughness.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**C. [✔]** Have the coordinator analyze each query and dynamically decide which subagents to invoke based on its assessment of query requirements.
> Let the LLM coordinator independently reason about each query and select only the subagents that are truly necessary – this approach adapts naturally to diverse and evolving query distributions.

**D.** Train a query complexity classifier on labeled historical data to predict optimal subagent combinations, retraining periodically as query patterns evolve.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

---

## Q65. Production logs reveal inconsistent error handling: when lookup_order fails, the agent sometimes retries 5+ times (wasteful when the order ID doesn't exist), sometimes escalates immediately (premature for temporary network issues), and sometimes asks users for clarification (inappropriate when the issue is a backend permission error). Investigation shows your MCP tool returns uniform error responses: {"isError": true, "content": [{"type": "text", "text": "Operation failed"}]}. The agent cannot distinguish between error types.

What's the most effective improvement?

**A.** Create an analyze_error MCP tool the agent calls after any failure to determine the error category and recommended action.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B.** Implement retry logic with exponential backoff in your MCP server for all errors, returning to the agent only after retries are exhausted.
> Retrying only helps when the problem is transient; it does not fix a design or classification problem by itself.

**C.** Add few-shot examples to the system prompt demonstrating how to interpret error message patterns and select appropriate responses for each.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**D. [✔]** Enhance error responses with structured metadata: include errorCategory (transient/validation/permission), isRetryable boolean, and a description of what caused the failure.
> Provide agents with the necessary information to make the right decision: category, retryability and human-readable cause.

---

## Q66. Users report that final reports sometimes lack depth on specific subtopics. Investigation shows that the document analysis agent frequently identifies gaps—for instance, noting "the retrieved sources discuss API authentication but lack details on token refresh patterns"—but under the current strict pipeline, this insight isn't actionable since search has already completed.

What's the most effective architectural change?

**A. [✔]** Have the analysis agent report specific gaps to the coordinator, which triggers targeted searches and re-invokes analysis until sufficient.
> The core problem is a rigid one-way pipeline where gap insights arrive after search is finished. The best fix is a closed feedback loop: the analysis agent reports specific gaps as structured output, the coordinator launches targeted follow-up searches, and analysis runs again until coverage is sufficient. That makes the missing-information signal actionable instead of leaving it as a passive observation.

**B.** Have the synthesis agent attach confidence scores to each section and flag areas with insufficient coverage for manual review.
> This defers the problem rather than solving the system behavior that caused it.

**C.** Have the coordinator review analysis output for gap indicators and re-invoke search with gapinformed queries when gaps are detected.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Add a research planning agent before the search phase that decomposes topics into specific sub- questions.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q67. This currently requires manually copy-pasting content into conversations. The team wants the agent to access this standard Jira ticket data directly.

What's the most effective approach?

**A. [✔]** Integrate an existing Jira MCP server that exposes tickets, comments, and metadata through discoverable tool interfaces.
> For standard third-party service data like Jira tickets, Anthropic's recommended practice is to integrate an existing MCP server, which provides discoverable, typed tool interfaces with managed authentication. Building a custom MCP server (B) is unnecessary effort for standard ticket data, markdown exports (A) go stale and require manual syncing, and ad-hoc curl calls (D) are brittle and expose credentials inline.

**B.** Use the Bash tool with curl to call Jira's REST API, including authentication headers and parsing JSON responses inline.
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**C.** Build a custom MCP server wrapping Jira's API with tools designed specifically for this team's code review workflow.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Export Jira tickets to markdown files in the repository that the agent accesses using the Read tool.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q68. A critical bug is affecting production users. Error logs show exceptions in the OrderProcessing module with a clear stack trace pointing to a specific area, but you haven't worked with this module before.

What's the most effective approach?

**A.** Enter plan mode to explore the module's architecture and dependencies before attempting any fix.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B.** Start with direct execution to gather initial information, then switch to plan mode to design a comprehensive solution before implementing.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C. [✔]** Use direct execution to examine the stack trace, read the relevant code, and implement a fix once you identify the root cause.
> Debugging is adaptive — each file you read changes the most useful next step, so let the agent follow the evidence. The stack trace already points straight at the failure, so direct execution (read the trace read the relevant code fix once the root cause is identified) is the fastest, most reliable path.

**D.** Use plan mode to analyze the error in context of the module's design, enumerate potential root causes, and prioritize fixes systematically.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

---

## Q69. After deploying the automated review, you notice high precision but low recall — real bugs are slipping through undetected. Investigation reveals your review prompt instructs Claude to "only report high- confidence issues you are certain about" and "err on the side of not commenting." Developers appreciate the low noise, but a race condition that caused a production outage was visible in a reviewed PR and went unreported. You need to substantially improve bug detection while keeping false positive rates manageable for your team.

What is the most effective approach?

**A.** Expand the context window by including related test files, recent git history, and the module's dependency graph alongside the diff, giving Claude richer signals to assess issue severity.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B. [✔]** Split the review into a finding stage where Claude's goal is coverage — flagging every potential issue with confidence and severity metadata — and a separate stage that thresholds those findings.
> The best approach is to separate coverage from filtering. Let the review stage report every plausible finding together with confidence and severity metadata, then apply thresholding in a later stage. This improves recall substantially without forcing the team to accept raw unfiltered output as the final review result.

**C.** Add detailed few-shot examples demonstrating bug categories Claude should flag — race conditions, null dereferences, error handling gaps — while keeping the high-confidence filtering instruction to maintain current precision levels.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**D.** Remove the conservative filtering instructions and prompt Claude to report all potential issues, then apply a programmatic filter to deduplicate and suppress categories that historically generate false positives.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

---

## Q70. Your remove_team_member tool uses a dry_run: boolean parameter for previewing impacts before execution. Production monitoring shows the agent bypasses the preview step in 15% of calls by calling with dry_run=false directly. You need to ensure every removal is preceded by a preview that the user explicitly confirms.

What is the most reliable approach?

**A.** Add server-side validation that permits dry_run=false only when a dry_run=true call with identical parameters occurred within the past 60 seconds.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Annotate the tool as requiring confirmation and configure the orchestration layer to prompt the user for approval before forwarding any calls to annotated tools.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C. [✔]** Replace with two tools: preview_remove_member returns impact details and a single-use confirmation token; execute_remove_member requires that token, binding execution to the specific previewed action.
> The best approach is to Replace with two tools: preview_remove_member returns impact details and a single-use confirmation token; execute_remove_member requires that token, binding execution to the specific previewed action. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Add detailed instructions and few-shot examples to the tool description requiring the agent to always call with dry_run=true first and wait for user confirmation before calling with dry_run=false.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

---

## Q71. Your invoice extraction uses tool use with strict JSON schemas. JSON syntax errors never occur, but 12% of extractions fail semantic validation--for example, line Item amounts don't extracted total, or vendor IDs don't match valid formats. These failures currently route to manual review.

What's the most effective approach to reduce manual review volume while maintaining accuracy?

**A. [✔]** When validation falls, make a follow-up request with the document, extraction, and validation errors for model correction.
> The best approach is to When validation falls, make a follow-up request with the document, extraction, and validation errors for model correction. This is the most reliable way to keep the output aligned with the required structure and reduce downstream parsing or validation failures.

**B.** Add stricter schema constraints with detailed field descriptions to prevent the model from generating invalid values initially.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**C.** Implement post-processing logic that automatically corrects common amors, such as recalculating totais from line items when sums don't match.
> This still leaves the critical decision to model discretion, which is exactly what the scenario says is failing.

**D.** Retry the extraction up to 3 times when validation fallis, accepting the first result that passes validation.
> This is incorrect because retrying by itself does not resolve the underlying cause unless the failure is clearly transient.

---

## Q72. Your system must extract event details from calendar invitations and output JSON that strictly conforms to a schema with fields for title, date, time, location, and attendees. Downstream reject any malformed or non- conformant JSON.

What approach provides the most reliable schema compliance?

**A.** Pre-fill Claude's response with an opening brace to force JSON output, then complete and parse the response.
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**B.** Append instructions like "Output only valid JSON matching the schema exactly" and implement retry logic to re-prompt when JSON parsing fails.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C. [✔]** Define a tool with your target schema as input parameters and have Claude call it with the extracted data.
> The best approach is to Define a tool with your target schema as input parameters and have Claude call it with the extracted data. This is the most reliable way to keep the output aligned with the required structure and reduce downstream parsing or validation failures.

**D.** Include detailed JSON formatting instructions and the target schema in your prompt, then parse Claude's text response as JSON.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

---

## Q73. Your extraction system uses tool_use with a JSON schema containing 12 fields and detailed descriptions, totaling approximately 2,500 tokens for the complete tool definition. Processing documents under 150K tokens yields 98% accuracy. For documents between 175-190K tokens, accuracy drops to 71%, with information from the final third consistently missed. The model's context window is 200K tokens.

What is the most likely cause?

**A.** Very long documents exceed the model's effective attention span regardless of context limits, causing accuracy degradation for content farther from the prompt instructions.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B. [✔]** Tool definitions consume input context tokens. Combined with system prompts and document content, the total approaches the context limit, degrading end-of-document processing.
> The best approach is to Tool definitions consume input context tokens. Combined with system prompts and document content, the total approaches the context limit, degrading end-of-document processing. This is the most reliable way to keep the output aligned with the required structure and reduce downstream parsing or validation failures.

**C.** Schemas exceeding 8-10 fields increase decision complexity during parameter generation, reducing extraction accuracy independent of document length.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**D.** The model distributes attention proportionally across input length, causing fields mentioned only once near the document's end to receive insufficient processing focus.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

---

## Q74. The extraction pipeline receives documents of varying types—some are invoices, others are contracts, and some are receipts. You've defined separate extraction tools, each with its own schema tailored to the document type. During testing, you observe that with tool_choice: "auto", Claude sometimes returns conversational text instead of calling an extraction tool, causing downstream parsing failures. You need guaranteed structured output without knowing the document type in advance.

What's the most effective approach?

**A.** Add a preliminary classification call, then make a second call with tool_choice forced to the identified extraction tool.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**B.** Consolidate all document types into a single unified-schema extraction tool and force that tool.
> Collapsing everything into one path reduces precision and usually makes the system harder to control, not easier.

**C. [✔]** Set tool_choice: "any" with all extraction tools defined.
> When you need guaranteed structured output but do not know the document type upfront, the most reliable approach is a two-step flow: classify first, then force tool_choice to the correct extractor. Leaving selection on auto still allows conversational responses, while collapsing everything into one giant schema usually hurts precision.

**D.** Keep tool_choice: "auto" with system prompt instructions requiring tool use.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

---

## Q75. Monitoring shows 12% of extractions fall Pydantic validation with specific errors like "expected float for quantity, got '2 to 3". Retrying these requests without modification produces failures.

What's the most effective approach to recover from these validation failures?

**A.** Set temperature to 0 to eliminate output variability and ensure consistent formatting
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B.** Implement a secondary pipeline using a larger model tier to reprocess documents that fail validation
> Changing model size may affect cost or quality, but it does not directly address the root cause in this scenario.

**C.** Pre-process source documents to standardize problematic formats before sending them for extraction
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**D. [✔]** Send a follow-up request including the validation error, asking the model to correct its output
> The best approach is to Send a follow-up request including the validation error, asking the model to correct its output. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

---

## Q76. After three months of weekly sessions, your conversation history has grown to 85,000 tokens. When users ask "What did we conclude about the theme of isolation?", the assistant provides generic literary analysis rather than referencing the group's specific insights from earlier sessions. Discussions often build on previous meetings' conclusions, so maintaining narrative context is important.

What's the most effective approach?

**A.** Use semantic embedding to index the full conversation history and retrieve only relevant past exchanges for each user query, replacing the linear conversation format with retrieved segments.
> Dumping the full transcript adds noise and makes it harder for the next actor to find the key facts quickly.

**B. [✔]** Implement progressive summarization where older conversation blocks are replaced with concise summaries that explicitly extract key conclusions, decisions, and recurring themes, keeping recent exchanges verbatim.
> When a conversation grows long but still depends on earlier conclusions, progressive summarization is the most balanced approach. It compresses older discussion into reusable takeaways while preserving recent exchanges verbatim.

**C.** Add structured XML tags to mark significant discussion conclusions throughout the conversation history.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**D.** Implement rolling window truncation to keep only the most recent 25,000 tokens.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q77. You're Implementing a feature where users refine their playlist preferences through multiple conversation turns. After deploying, you notice Claude's responses don't reflect what us earlier in the same conversation— for example, a user says they love jazz, but two messages later Claude asks what genres they enjoy.

What is the most likely cause?

**A. [✔]** Your application isn't including prior messages in the messages array
> If Claude immediately forgets what was said a few turns ago in the same conversation, it's usually because the application doesn't retransmit the full message history in each API call. Claude does not maintain state across requests if the application does not provide context again.

**B.** The Claude API requires a session_id parameter that you haven't configured
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Claude requires a vector database connection to maintain conversation memory
> This adds infrastructure but does not directly solve the failure mode described in the question.

**D.** The model's context window has been exceeded by the conversation length
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q78. Your home renovation planning assistant uses a system prompt defining an expert contractor persona with specific guidelines: always ask about budget, suggest alternatives at multiple price points, and confirm timeline requirements. During testing, responses follow these guidelines for turns 1-4, but by turn 7, the assistant gives generic advice without asking about budget or timeline. The conversation totals only 2,500 tokens.

What is the most likely cause?

**A.** The model's attention on system prompt instructions naturally weakens as turns accumulate.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B.** System prompts only establish initial behavior and don't persist across all turns.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** The system prompt is only sent with the first API request.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D. [✔]** The assistant's accumulated responses are diluting the system prompt's influence.
> In this case the conversation is still short compared to the context window, so the error does not come from the token limit. The most likely problem is that the influence of system prompts is diluted as conversation history accumulates, causing the model to adhere less closely to the initial guidelines.

---

## Q79. Users report that during extended conversations, the AI loses track of specific topics, examples, and preferences they mentioned earlier in the session. Your current implementation uses a sliding window that keeps only the most recent 25 message pairs to stay within context limits.

What's the most effective approach to maintain awareness of earlier conversation content while managing context size?

**A.** Implement vector similarity search over the full conversation history, retrieving relevant past messages for each user query.
> Dumping the full transcript adds noise and makes it harder for the next actor to find the key facts quickly.

**B. [✔]** Replace the sliding window with a hybrid approach: summarize older messages while keeping recent messages verbatim.
> The best approach is to Replace the sliding window with a hybrid approach: summarize older messages while keeping recent messages verbatim. This manages context more deliberately so the model keeps the most important information available without depending on brittle long-history recall.

**C.** Increase the window size to 50 message pairs to retain more conversation history before truncation.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**D.** Add a separate API call each turn to summarize messages being dropped, prepending this running summary to the conversation.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q80. During QA testing, you notice that Claude follows your system prompt guidelines consistently in the first 10- 15 turns, but by turn 25-30, responses begin deviating—using informal tone when formality was specified, occasionally skipping required formatting, or providing information types the guidelines restrict. Conversation length is well within context limits (typically 30,000 tokens out of 200,000 available).

What's the most effective approach to maintain consistent behavior throughout extended conversations?

**A.** Implement post-response validation that regenerates each response until it conforms to the specified guidelines.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B.** Move behavioral guidelines from the system prompt into the first user message.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C. [✔]** Insert user-role messages that reinforce critical guidelines at natural conversation breakpoints, especially before complex requests.
> The best approach is to Insert user-role messages that reinforce critical guidelines at natural conversation breakpoints, especially before complex requests. This manages context more deliberately so the model keeps the most important information available without depending on brittle long-history recall.

**D.** Automatically start a new conversation after 20 turns, passing a summary of the prior context to maintain continuity.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q81. During a conversation about order tracking, your external system receives a webhook indicating the user's package has shipped. The user is actively chatting and will likely send a follow-up message soon. You want the assistant to naturally incorporate this status change in its next response.

What's the most effective approach?

**A. [✔]** Add the current shipping status to the system prompt before the next API call.
> The best approach is to Add the current shipping status to the system prompt before the next API call. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**B.** Append the status update as a prefix to the next user message before calling the API.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Configure the assistant to call a get_order_status tool at the start of every response.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Immediately send an API request with the update as a synthetic user message, generating an unsolicited assistant response.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q82. Users report that responses feel repetitive across turns—each message begins with phrases like "Certainly!" or "I'd be happy to help!" even deep into conversations. You want responses to feel more natural, without these repetitive openers.

What's the most effective approach?

**A.** Add system prompt instructions specifying phrases to avoid, such as "Never begin responses with 'Certainly' or similar affirmations"
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B.** Implement post-processing to detect and strip common greeting phrases from response beginnings
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Append a partial assistant message with a direct response opening that the model will continue from
> The best approach is to Append a partial assistant message with a direct response opening that the model will continue from. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Lower the temperature parameter to make response openings more deterministic and less variable
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q83. Users frequently send ambiguous requests like "book a venue for the party" without specifying date, guest count, or budget. Your evaluation shows the assistant asks an average of 4.2 clarifying questions before taking any action, causing 35% of users to abandon mid-conversation. However, when you reduce questions, users sometimes receive recommendations that don't match their preferences.

What's the most effective approach to improve this trade-off?

**A.** Configure the assistant to proceed with reasonable defaults (medium-sized venue, next weekend, moderate budget) without explicitly stating these assumptions, allowing users to provide corrections if results don't match expectations.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Configure the assistant to consolidate all clarifying questions into a single compound question (e.g., "What date, guest count, and budget are you considering?") to reduce the total number of conversational turns.
> Collapsing everything into one path reduces precision and usually makes the system harder to control, not easier.

**C.** Implement a structured intake form that collects all required parameters (date, guest count, budget, venue type) upfront before the assistant begins providing any recommendations.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D. [✔]** Instruct the assistant to state explicit assumptions based on conversation history, proceed with recommendations while inviting corrections, and reserve clarifying questions only for irreversible actions like confirming bookings.
> The best approach is to Instruct the assistant to state explicit assumptions based on conversation history, proceed with recommendations while inviting corrections, and reserve clarifying questions only for irreversible actions like confirming bookings. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

---

## Q84. Your conversational AI tutor has a 2,800-token system prompt containing teaching methodology, persona guidelines, and detailed written instructions for adapting explanations to different proficiency levels. User testing reveals that in conversations exceeding 12 turns (approximately 4,000 tokens of conversation history), the assistant increasingly ignores the proficiency-adaptation guidelines, defaulting to intermediate-level explanations regardless of the learner's stated level.

What's the most effective approach to ensure consistent adherence to these guidelines throughout extended conversations?

**A.** Restructure the system prompt to place the proficiency-adaptation rules in a clearly-marked final section immediately before the conversation history begins.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B. [✔]** Replace the verbose proficiency guidelines with few-shot examples demonstrating appropriate responses at each proficiency level, showing concrete differences in vocabulary, complexity, and explanation depth.
> The best approach is to Replace the verbose proficiency guidelines with few-shot examples demonstrating appropriate responses at each proficiency level, showing concrete differences in vocabulary, complexity, and explanation depth. This manages context more deliberately so the model keeps the most important information available without depending on brittle long-history recall.

**C.** Inject a condensed reminder of the proficiency requirements into the conversation as a system message every 4-5 turns.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**D.** After each assistant response, make a separate API call to evaluate whether the difficulty level matched the learner's profile, regenerating responses that don't align.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q85. The system routes documents with extraction confidence below 85% to human review. A quarterly audit reveals that 12% of high-confidence extractions (>85%) also contain errors—cases where the model finds plausible-but-incorrect values. Error sources vary: comparison tables showing competitor specs, appendices referencing different product variants, and ambiguous phrasing the model misinterprets. You need a sustainable strategy to catch these high-confidence errors and measure whether improvements reduce the error rate over time.

What approach is most effective?

**A.** Lower the confidence threshold from 85% to 70%, routing a larger volume of extractions to human review.
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

**B.** Implement heuristic rules that flag documents containing comparison tables or appendices for review regardless of confidence score.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C.** Add a verification pass that re-extracts from each high-confidence document, flagging cases where the two extraction attempts produce different results.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**D. [✔]** Implement stratified random sampling reviewing a fixed percentage of high-confidence extractions weekly, enabling error rate measurement and novel pattern detection.
> The best approach is to Implement stratified random sampling reviewing a fixed percentage of high-confidence extractions weekly, enabling error rate measurement and novel pattern detection. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

---

## Q86. Your research assistant helps users analyze academic papers over extended conversations. User testing reveals a recurring issue: after conversations exceed 60K tokens, users ask follow-up questions requiring precise numerical details from papers discussed earlier—sample sizes, exact p-values, specific inclusion criteria. Your current approach summarizes paper discussions after 8 turns to stay within context limits. Users report that responses to these precision-dependent questions are often hedged or inaccurate.

What's the most effective architectural change?

**A.** Implement retrieval that re-injects relevant paper sections when the user's question suggests they need specific numerical details.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B.** Use a separate Claude call with explicit instructions to generate higher-fidelity summaries that preserve all numerical details and statistical values.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C. [✔]** Maintain a structured database of key facts extracted from each paper (sample sizes, statistics, methods) and retrieve relevant entries into context when precision-dependent questions are detected.
> The best approach is to Maintain a structured database of key facts extracted from each paper (sample sizes, statistics, methods) and retrieve relevant entries into context when precision-dependent questions are detected. This manages context more deliberately so the model keeps the most important information available without depending on brittle long-history recall.

**D.** Keep source text from methodology and results sections in context permanently, while summarizing only the conversational discussion and interpretation portions.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q87. A security audit requires updating your authentication library from v2 to v3. The migration guide documents breaking changes: authenticate() now returns a Promise instead of accepting a callback, the User type has restructured fields, and three deprecated methods were removed. Grep shows the library is imported in 45 files across several modules.

What's the most effective approach?

**A.** Paste the migration guide's breaking changes into your prompt and use direct execution to update all usages across the 45 files.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B.** Create a custom slash command encapsulating the migration transformations, then execute it against each file without prior codebase exploration.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Update the dependency version, run the test suite, and use Claude Code to fix each failure as it appears.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D. [✔]** Enter plan mode to explore library usage across modules, map affected code paths, then create a migration strategy before implementing.
> The best approach is to Enter plan mode to explore library usage across modules, map affected code paths, then create a migration strategy before implementing. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

---

## Q88. You've asked Claude Code to build a PDF report generation feature. The initial implementation queries the database correctly, but the output has formatting issues: table columns are too narrow causing content truncation, dates display without proper formatting, and page break handling is incorrect. You've noticed these issues interact— changing column widths affects how dates render, and page breaks depend on content height.

What's the most effective approach for iterating toward a working solution?

**A.** Start fresh with a detailed prompt specifying all formatting requirements upfront.
> Starting over throws away useful context that the scenario is trying to preserve, so it adds cost without solving the underlying problem.

**B.** Show Claude an example of a correctly formatted report and ask it to match that output, rather than listing the specific technical issues.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Address the column width issue first with specific measurements, verify it works, then fix date formatting within the corrected columns, then adjust page breaks— testing after each change.
> The best approach is to Address the column width issue first with specific measurements, verify it works, then fix date formatting within the corrected columns, then adjust page breaks— testing after each change. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Provide all three issues in a single detailed message with exact specifications for each, allowing Claude to address them together in one update.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q89. You're implementing a new payment processing module that must follow your project's established patterns for database transactions, error handling, and audit logging. You've identified three existing modules that exemplify these patterns: db_utils.py, error_handlers.py, and audit_logger.py. This is a one-off integration task—these patterns are well-documented in your team wiki and don't need additional project-level documentation.

What's the most effective approach?

**A.** Ask Claude to explore your codebase to find and understand the transaction, error handling, and logging patterns before generating the new module.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B.** Add documentation of each pattern to your CLAUDE.md file, establishing them as project conventions that Claude will apply automatically.
> Documentation may give useful background, but it is not a reliable way to discover every real caller or usage path in code.

**C.** Describe the patterns from the three modules in natural language in your prompt, explaining the transaction handling approach, error format, and logging conventions Claude should follow.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D. [✔]** Use @references to include the three modules directly in your prompt, giving Claude concrete code examples of the patterns to follow.
> The best approach is to Use @references to include the three modules directly in your prompt, giving Claude concrete code examples of the patterns to follow. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

---

## Q90. Your monorepo contains shared coding standards in /docs/standards/security-rules.md (for services handling user data), testing-patterns.md (for all packages), and api-conventions.md (for API-facing services). Your 15 packages are organized by feature domain (/packages/auth/, /packages/billing/, /packages/notifications/, etc.) without naming conventions indicating which handle user data or expose APIs. Package maintainers are expected to configure their own local development settings, as they understand their package's domain requirements. Currently, all package CLAUDE.md files duplicate all three standards, applying irrelevant guidance.

What's the most effective approach?

**A.** Create a shared-standards.nd that uses @imports to combine all three standards, then have each package's CLAUDE.md import that combined file.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B. [✔]** Use @imports in each package's CLAUDE.md to reference only the specific standard files relevant to that package, based on the maintainer's domain knowledge.
> The best approach is to Use @imports in each package's CLAUDE.md to reference only the specific standard files relevant to that package, based on the maintainer's domain knowledge. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**C.** Create claude/rules/ files for each standard with YAML frontmatter paths listing every package directory where that standard should apply.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Put all standards in the root CLAUDE.md with override instructions like "ignore security-rules.md when working in packages that don't handle user data."
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

---

## Q91. The system needs to extract candidate information (name, contact details, skills, work experience, education) from uploaded resumes. The extracted data must strictly conform to a predefined JSON schema, as missing required fields or incorrect data types will cause downstream validation failures.

What is the most reliable approach to ensure Claude's output consistently matches the schema?

**A.** Include detailed JSON formatting instructions and a template example in the system prompt, asking Claude to output only valid JSON.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B.** Parse Claude's text response with regex patterns to extract JSON objects, using retry logic for malformed responses.
> This is incorrect because retrying by itself does not resolve the underlying cause unless the failure is clearly transient.

**C. [✔]** Define a tool with an input schema matching your required JSON structure and extract the data from Claude's tool_use response.
> The best approach is to Define a tool with an input schema matching your required JSON structure and extract the data from Claude's tool_use response. This is the most reliable way to keep the output aligned with the required structure and reduce downstream parsing or validation failures.

**D.** Make two separate API calls—first extracting information as text, then asking Claude to format that text as JSON.
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

---

## Q92. Anthropic's tool use documentation states: "Write instructive error messages. Instead of generic errors like 'failed', include what went wrong and what Claude should try next." A billing dispute agent uses lookup_order, which catches all exceptions and returns a tool_result with is_error: true and the message "execution failed". Monitoring shows two failure modes: the agent retries the identical call until hitting the turn limit, or it immediately calls escalate_to_human without trying alternative tools.

Which change follows the documented recommendation and gives Claude the information it needs to select the correct recovery action for each error type?

**A.** Implement retry logic with exponential backoff inside each tool implementation so transient errors are resolved transparently within the tool before any failure result is surfaced to Claude in the agentic loop.
> This is incorrect because retrying by itself does not resolve the underlying cause unless the failure is clearly transient.

**B. [✔]** Return error-type-specific messages with is_error: true, e.g., "order not found-try get_customer to search by phone" for data errors and "Database timeout (transient)-retry should succeed" for infrastructure errors.
> The best approach is to Return error-type-specific messages with is_error: true, e.g., "order not found-try get_customer to search by phone" for data errors and "Database timeout (transient)-retry should succeed" for infrastructure errors. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

**C.** Add an error classification step in the agentic loop that intercepts tool errors before Claude sees them, tags each as "retry" "try_alternative," or "escalate," and adds that recommendation to the tool result.
> This is incorrect because retrying by itself does not resolve the underlying cause unless the failure is clearly transient.

**D.** Remove is_error: true and return the error details as normal tool content, so Claude reasons about the response as data rather than treating it as a flagged failure condition that biases retry behavior.
> This is incorrect because retrying by itself does not resolve the underlying cause unless the failure is clearly transient.

---

## Q93. Production logs reveal inconsistent error handling: when tool_code fails, the agent sometimes retries 5 times (even if the tool_id doesn't exist), sometimes escalates immediately (premature for temporary network issues), and sometimes adds user-friendly explanation (inappropriate when the issue is a backend permission error). Investigation shows four MCP tool returns uniform error responses: {"status": "error", "content": "{"type": "Error", "message": "Operation failed."}"}.

The agent learns different types. What's the most effective improvement?

**A.** Add a few-shot examples to the system prompt demonstrating how to interpret error message patterns and select appropriate responses for each.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**B.** Implement retry logic with exponential backoff in your MCP server for all errors, returning to the agent only after retries are exhausted.
> Retrying only helps when the problem is transient; it does not fix a design or classification problem by itself.

**C.** Create an analyze_error MCP tool the agent calls after any failure to determine the error category and recommended action.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**D. [✔]** Enhance error responses with structured metadata. Include error_category (transient/retriable/permission), reason, and a description of what caused the failure.
> The best approach is to Enhance error responses with structured metadata. Include error_category (transient/retriable/permission), reason, and a description of what caused the failure. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

---

## Q94. Your code review prompts include both implementation changes and the corresponding test file, but the LLM's review comments fail to point out untested code paths. Analysis reveals the model correctly flags functions that have no tests at all, but fails to identify when conditional branches or error-handling paths within tested functions that have no tests at all, but fails to identify when conditional branches or error-handling paths within tested functio lack coverage.

What's the most effective way to improve detection of branch-level coverage gaps without overcomplicating the pipeline?

**A.** Add explicit instructions directing the model to enumerate each conditional branch and exception path, then verify each has a corresponding test assertion.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B. [✔]** Include few-shot examples showing code with an uncovered branch paired with the review comment identifying the specific missing test case.
> The best approach is to Include few-shot examples showing code with an uncovered branch paired with the review comment identifying the specific missing test case. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

**C.** Restructure the prompt to interleave implementation and tests, presenting each function followed immediately by its test cases
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D.** Implement a multi-pass pipeline where separate LLM calls first extract all conditional branches, then cross-reference each against test assertions in a second pass.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

---

## Q95. Your pipeline uses a tool called extract_metadata with a JSON schema for paper details. You've also defined lookup_citations and verify_doi tools for enrichment. During testing, you notice that when users include requests like "extract the metadata and tell me how cited it is," Claude sometimes calls lookup_citations first, which fails because it needs the DOI that extract_metadata would provide.

What's the most effective way to ensure structured metadata extraction happens first?

**A.** Set tool_choice to "auto" and reorder the tool definitions so extract_metadata appears first in the tools array, since Claude prioritizes earlier-listed tools.
> This still leaves the critical decision to model discretion, which is exactly what the scenario says is failing.

**B.** Set tool_choice to "any" so Claude must use a tool, combined with system prompt instructions prioritizing extract_metadata.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** Set tool_choice to {"type": "tool", "name": "extract_metadata"} for every API call in the pipeline, ensuring Claude always extracts metadata before any enrichment can occur.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**D. [✔]** Set tool_choice to {"type": "tool", "name": "extract_metadata"} and process the enrichment requests in subsequent turns after receiving the extracted metadata.
> tool_choice=specific-tool deterministically forces extract_metadata on the first turn. Then you hand control back to 'auto' to let the model use citations/DOI enrichment with the metadata in context.

---

## Q96. Your pipeline reviews every PR using a single API call with a static prompt containing the diff and full text of each changed file — unchanged files are not included. Reviews are posted asynchronously and don't block PR creation. Developers report that reviews consistently miss bugs involving cross-file interactions — for example, a PR renames a function's parameters but the review doesn't flag callers in unchanged files that still use the old argument order. Evaluation shows cross-file bugs account for 35% of production incidents from reviewed PRs.

What is the most effective change to your review design?

**A.** Use static analysis to build a dependency graph of changed code, then expand the prompt to include all files within two dependency hops of any changed file.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B. [✔]** Redesign the review as a turn-limited agentic task where the model can read files and search the codebase via tools, following references to verify cross-file findings.
> The failure is a missing-context problem: callers live in unchanged files the static prompt never includes, so chain-of-thought (B) cannot help the model reason about code it cannot see, and static heuristics (C, D) bloat context while still missing dynamic or multi-hop references. Anthropic's agent guidance favors agentic search — letting the model retrieve exactly the context it needs via file-read/search tools — and the asynchronous, nonblocking review pipeline tolerates the added latency, while a turn limit bounds cost.

**C.** Add chain-of-thought instructions asking the model to list all external references in the diff, then reason step-by-step about how each change might affect callers in other files.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D.** Run parallel review passes per changed file with direct dependents included in each pass, then aggregate and deduplicate findings using a final summarization call.
> This adds coordination overhead and is not justified unless the work is clearly separable into independent subtasks.

---

## Q97. Your search Flights tool calls an external airline API that occasionally returns a 503 Service Unavailable error.

What is the most effective way to handle this error in your tool implementation?

**A.** Return an error message in the tool result explaining the service is temporarily unavailable.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B. [✔]** Automatically retry the request up to five times with exponential backoff before returning results to the agent.
> The best approach is to Automatically retry the request up to five times with exponential backoff before returning results to the agent. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

**C.** Return an empty flight list as if the search succeeded but found no matching flights.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**D.** Log the error internally and return an empty response, letting the model continue without the flight data.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

---

## Q98. Your agent has a log_workout tool that accepts exercise_type (string), value (number), and measurement (string). Production monitoring shows the agent frequently passes mismatched combinations-using measurement: "reps" for cardio exercises like running, or measurement: "miles" for strength exercises like bench press. Your exercises naturally divide into two categories: cardio (measured in time or distance) and strength (measured in reps and sets). 23% of tool calls have invalid combinations.

What approach would most effectively reduce these errors?

**A.** Implement server-side validation returning descriptive errors for invalid combinations, allowing the agent to retry with corrections.
> This is incorrect because retrying by itself does not resolve the underlying cause unless the failure is clearly transient.

**B.** Add explicit examples to the tool description showing valid combinations (e.g., "For running: use minutes or miles. For push-ups: use reps") with constraints for each exercise category.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**C. [✔]** Split into log_cardio_workout (with duration_minutes or distance_miles parameters) and log_strength_workout (with reps and sets parameters).
> The best approach is to Split into log_cardio_workout (with duration_minutes or distance_miles parameters) and log_strength_workout (with reps and sets parameters). This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

**D.** Add enum constraints on measurement limiting values to "minutes", "miles", "reps", or "sets" to prevent arbitrary measurement strings.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

---

## Q99. During initial testing, you notice that Claude doesn't seem to remember vocabulary words from earlier in the conversation. When a student asks "Can you quiz me on those words?", responds as if no words have been discussed.

What is the most likely explanation?

**A.** You need to enable conversation persistence by passing a session ID parameter with each API call.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Your system prompt needs explicit instructions telling Claude to remember information from earlier turns.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** The model's context window has filled up, causing earlier conversation content to be dropped.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D. [✔]** You're not including prior messages in each API request—the stateless API doesn't retain conversation history.
> The best approach is to You're not including prior messages in each API request—the stateless API doesn't retain conversation history. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

---

## Q100. A new user's first message is "Set up my focus music," This could mean configure preferences, create a playlist, or play music immediately. Your system supports all three actions.

What's the effective approach?

**A.** Start preference configuration by asking about genres, temps, and artists they prefer for focus.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Create a new "Focus" playlist with curated tracks and notify the user it's ready.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Play popular focus tracks Immediately and let the user redirect if needed
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D. [✔]** Ask one clarifying question about action type: play now or configure for later
> The best approach is to Ask one clarifying question about action type: play now or configure for later. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

---

## Q101. Your conversational assistant frequently generates multiple clarifying questions when users make ambiguous requests. When a user asks "Can you help me with the report?", the assistant responds: "I'd be happy to help! Could you tell me: 1) Which report? 2) What kind of help—drafting, reviewing, or formatting? 3) What's your deadline?" User analytics show a 40% conversation abandonment rate after these multi-question responses.

What's the most effective way to reduce friction while appropriately handling ambiguity?

**A. [✔]** Modify the system prompt to instruct the assistant to make reasonable assumptions from available context, state those assumptions explicitly, and offer to adjust if the interpretation is wrong.
> The best approach is to Modify the system prompt to instruct the assistant to make reasonable assumptions from available context, state those assumptions explicitly, and offer to adjust if the interpretation is wrong. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**B.** Limit the assistant to one clarifying question per turn, using conversation history to accumulate answers over multiple exchanges rather than requesting everything upfront.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Add a preprocessing step using a smaller model to classify request ambiguity on a 1-5 scale, routing high-ambiguity requests to a clarification dialog and low-ambiguity requests directly to the assistant.
> Changing model size may affect cost or quality, but it does not directly address the root cause in this scenario.

**D.** Create a lookup table of common request patterns with predefined default interpretations, having the assistant respond with those defaults without stating the assumptions made.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q102. You need to add a date validation check ensuring event dates are in the future. This requires adding a conditional statement to one existing function in a single file.

What is the most appropriate approach?

**A. [✔]** Use direct execution to make the change
> The best approach is to Use direct execution to make the change. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**B.** Enter plan mode to analyze how the validation might impact other parts of the reservation flow
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Start with extended thinking mode enabled to ensure thorough reasoning about the validation logic
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Enter plan mode first to create a detailed implementation strategy before making the change
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q103. Your team's CLAUDE.md includes a rule: "Use 4-space indentation and always run Prettier formatting." Despite this, code reviews reveal that roughly 30% of files Claude Code generates use inconsistent formatting — sometimes 2-space indentation, sometimes missing trailing commas. Adding emphasis ("IMPORTANT: You MUST use Prettier formatting") reduces violations to about 15%, but doesn't eliminate them.

What is the most effective way to ensure all generated code is consistently formatted?

**A. [✔]** Configure a Post ToolUse hook with an Edit|Write matcher that automatically runs Prettier on each file Claude modifies.
> The best approach is to Configure a Post ToolUse hook with an Edit|Write matcher that automatically runs Prettier on each file Claude modifies. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**B.** Extract the formatting rules into a dedicated skill that Claude loads automatically when generating code, with more detailed examples of correct formatting.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**C.** Add a Stop hook with a prompt-based check that evaluates whether generated code follows formatting standards and prompts Claude to fix violations.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D.** Split the formatting rules into path-scoped .claude/rules/ files that load when Claude works on matching file types.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q104. You're implementing a caching layer for API responses to speed up the /products endpoint. You have a rough idea—Redis with a 5-minute TTL—but you're new to production caching and aren't sure what other considerations a robust implementation requires.

What's the most effective way to start your iterative workflow?

**A.** Write a specification with your known requirements and "TBD" markers for uncertain areas, having Claude propose solutions for each TBD as it implements.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Start with a minimal request: "Add Redis caching to/products with 5-minute TTL." Add features and fix issues through follow-up prompts as problems surface during testing.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C. [✔]** Ask Claude to interview you about the caching requirements before implementing, surfacing considerations like invalidation strategies, cache layers, consistency guarantees, and failure modes.
> The best approach is to Ask Claude to interview you about the caching requirements before implementing, surfacing considerations like invalidation strategies, cache layers, consistency guarantees, and failure modes. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Use plan mode to analyze the current/products endpoint implementation, then provide your caching requirements once Claude explains how the existing code is structured.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q105. You've asked Claude to write a data migration script, but the initial output doesn't correctly handle records with null values in required fields.

What's the most effective way to iterate toward a working solution?

**A. [✔]** Provide a test case with example input containing null values and the expected output, then ask Claude to fix it.
> The best approach is to Provide a test case with example input containing null values and the expected output, then ask Claude to fix it. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**B.** Add "think harder about edge cases" to your prompt and request a complete rewrite of the migration logic.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** Describe the null value problem in detail and ask Claude to regenerate the entire script with improved edge case handling.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Manually edit the generated code to fix the null handling, then continue working with Claude on other parts.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q106. Production monitoring shows the research phase takes longer than expected. Analysis reveals the coordinator invokes the web search subagent, then invokes the document analysis subagent and waits again. These tasks are independent—neither requires the other's output.

What is the most effective way to run these subagents concurrently?

**A.** Add detailed instructions to the coordinator's system prompt explaining the performance benefits of parallel execution at the same time.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B.** Create an async orchestration layer outside the agent that spawns parallel threads, each running a separate coordinator.
> This adds coordination overhead and is not justified unless the work is clearly separable into independent subtasks.

**C.** Switch both subagents to use a Haiku-tier model instead of Sonnet to reduce their individual execution time.
> This adds coordination overhead and is not justified unless the work is clearly separable into independent subtasks.

**D. [✔]** Structure the coordinator to emit both Task tool calls (for web search and document analysis) in a single response message.
> The best approach is to Structure the coordinator to emit both Task tool calls (for web search and document analysis) in a single response message. This fits the coordination problem described and makes responsibilities, delegation, or handoff behavior more reliable.

---

## Q107. Your automated review calls the Claude API for each PR, using tool_use with a report_findings tool that returns a JSON array of finding objects (each with file_path, line_number, severity, category, and description). During testing on a large PR touching 30+ files, the response hits the max_tokens limit and the output is truncated mid-JSON, causing your pipeline's parser to fail.

What is the most effective way to handle this?

**A. [✔]** Split the review into multiple API calls that each analyze a subset of the changed files, then merge the resulting findings arrays.
> The best approach is to Split the review into multiple API calls that each analyze a subset of the changed files, then merge the resulting findings arrays. This is the most reliable way to keep the output aligned with the required structure and reduce downstream parsing or validation failures.

**B.** Switch from tool_use to prompting Claude to return findings as a markdown list.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** Add retry logic that detects truncated JSON and re-sends the request with instructions to report only critical and high severity findings.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D.** Increase max_tokens to the model's maximum and instruct Claude to keep finding descriptions under 50 words each.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

---

## Q108. An engineer sees an unfamiliar error message "SYNC_CONFLICT: entity version mismatch detected" in production logs but doesn't know which of the 12 services in the codebase generates it. They ask the agent to help locate the source code.

What exploration approach will most efficiently find the responsible code?

**A.** Use Glob to find files in directories commonly associated with error handling (such as errors/, exceptions/, or handlers/) across services, then Read each matching file.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B.** Use Grep to find all files that import the project's error handling module, then Read those files to locate custom error definitions.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**C. [✔]** Use Grep to search for distinctive text from the error message (like "SYNC_CONFLICT" or "entity version mismatch"), then Read the matching files to understand context.
> The best approach is to Use Grep to search for distinctive text from the error message (like "SYNC_CONFLICT" or "entity version mismatch"), then Read the matching files to understand context. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

**D.** Read the project's README and service configuration files to understand the architecture, then systematically Read source files in service directory.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

---

## Q109. An engineer asks your agent to add comprehensive tests to a legacy codebase with 200 files and minimal existing test coverage. The engineer hasn't specified which modules to prioritize.

How should the agent decompose this open-ended task?

**A.** Create a fixed testing schedule upfront based on directory structure, allocating equal effort to each top-level directory regardless of code complexity or business importance.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Start writing tests for the first module alphabetically, using test failures and imports to discover related files organically.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Systematically read all 200 files to create a complete function inventory before writing any tests, ensuring the testing plan accounts for every function before beginning.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D. [✔]** Use Glob and Grep to map codebase structure, identify heavily-coupled modules, create a prioritized plan for high-impact areas, and revise as dependencies are discovered.
> Anthropic's agent best practices favor efficient context gathering with search tools (Glob/Grep) over exhaustively reading every file, which would waste context and time. Prioritizing high-impact, heavily-coupled modules and iteratively revising the plan as dependencies surface is the correct way to decompose an open-ended task; A is wasteful, B ignores impact/complexity, and C is arbitrary and unplanned.

---

## Q110. Your productivity agent connects to three MCP servers: an issue tracker (search_issues, get_issue, create_comment), a documentation wiki (search_docs, get_page, list_spaces), and a database explorer (run_query, get_schema, list_databases). When engineers ask cross-system questions like "What database tables are affected by the authentication refactor in PROJ-1234?", monitoring shows the agent makes 8-10 sequential tool calls, frequently issues exploratory calls because it lacks visibility into what content each server contains, and exhausts context space before completing complex investigations.

What architectural change best leverages MCP capabilities to address these issues?

**A.** Consolidate all three servers into a unified MCP server with cross-referencing capabilities
> Collapsing everything into one path reduces precision and usually makes the system harder to control, not easier.

**B. [✔]** Expose each server's content catalog as MCP resources—issue summaries, documentation hierarchy, database schemas
> MCP resources are the protocol primitive designed for exactly this problem: servers expose browsable, application-controlled context (issue summaries, doc hierarchies, database schemas) that the agent can discover and read without exploratory tool-call round trips, directly fixing the visibility gap and context exhaustion. A rebuilds a monolith against MCP's composable design, C just adds more tools without leveraging MCP capabilities, and D's single-server keyword routing breaks inherently cross-system questions.

**C.** Add a prepare_investigation tool to each server that accepts a natural language question and returns relevant content summaries
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**D.** Add an orchestrator that routes questions to a single server based on keywords
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

---

## Q111. The synthesis agent completes its initial pass but flags that three key research questions remain unanswered because the web search and document analysis agents didn't find relevant information on those specific subtopics. The coordinator currently proceeds directly to report generation, producing reports with incomplete coverage.

What change would most effectively improve research completeness?

**A. [✔]** Have the coordinator evaluate synthesis output for gaps, then re-delegate to web search and document analysis with targeted queries before Invoking synthesis again.
> The best approach is to Have the coordinator evaluate synthesis output for gaps, then re-delegate to web search and document analysis with targeted queries before Invoking synthesis again. This fits the coordination problem described and makes responsibilities, delegation, or handoff behavior more reliable.

**B.** Increase the initial breadth of queries sent to web search and document analysis to reduce the probability of missing relevant information.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**C.** Have the report generation agent note which research questions couldn't be answered, so users understand the limitations of the final output.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**D.** Give the synthesis agent direct access to web search tools so it can autonomously fill knowledge gaps without returning control to the coordinator.
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

---

## Q112. Your documents (query) tool returns results as "Found 3 documents: Q2 Budget Proposal, Q2 Budget Forecast, Annual Review". You want the agent to document (4, multi) and doc (24, multi).

 What return format would best enable these multi-step workflows?

**A.** A JSON array of document titles extracted from the search results.
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**B.** More detailed human-readable descriptions including the size and authors.
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

**C. [✔]** Structured data containing document IDs and metadata for each result.
> The best approach is to Structured data containing document IDs and metadata for each result. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** URLs that users can click to open the document in their browser.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q113. Your agent has access to 50+ specialized API connectors for different external services. As the connector library grew, tool selection accuracy dropped to 58%. You design a search_connectors(description) tool that finds matching connectors, but in testing agents frequently skip searching and call connectors directly (often incorrectly), or search select wrong connectors from the filtered results.

How should you design the tool composition pattern to address both issues?

**A.** Design connectors with built-in compatibility validation that return descriptive errors for mismatched requests.
> It does not reduce the ambiguity that is causing the agent to pick the wrong tool in the first place.

**B.** Design a find_and_execute(description, params) composite tool that searches and immediately executes the best matching connector.
> It does not reduce the ambiguity that is causing the agent to pick the wrong tool in the first place.

**C. [✔]** Design search_connectors to dynamically add matched connectors to the agent's available tools. Connectors start unavailable and persist once discovered.
> The best approach is to Design search_connectors to dynamically add matched connectors to the agent's available tools. Connectors start unavailable and persist once discovered. This reduces tool-selection mistakes by making the decision surface clearer and better aligned with the agent's task.

**D.** Enhance all connector descriptions with detailed usage samples, edge cases, and input requirements. Add few-shot examples showing the correct search-then-use workflow.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

---

## Q114. Your publish article tool calls an external CMS API that occasionally returns transient errors (network timeouts, 503s) and non-transient errors (403 permission denied, 422 validation failure). Currently, every error is returned directly to the agent, which leads to the agent retrying non-transient errors and wasting turns on failures that will never succeed.

How should you partition error-handling responsibility between the tool implementation and the agent?

**A. [✔]** Handle transient errors (timeouts, 503s) with automatic retries inside the tool implementation, and surface non-transient errors (permission denied, validation fallures) to the agent with descriptive messages so it can take corrective action.
> The best approach is to Handle transient errors (timeouts, 503s) with automatic retries inside the tool implementation, and surface non-transient errors (permission denied, validation fallures) to the agent with descriptive messages so it can take corrective action. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

**B.** Implement a universal error handler that catches all exceptions and returns a generic "tool unavailable- try again later" message, shielding the agent from error complexity.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C.** Surface all errors to the agent immediately with detailed context, and let the agent decide which errors to retry and how many times-keeping the tool implementation stateless and simple.
> Retrying only helps when the problem is transient; it does not fix a design or classification problem by itself.

**D.** Handle all errors inside the tool: Implement retries with exponential backoff for every error type, and only surface a failure to the agent after a fixed number of retry attempts have been exhausted.
> Retrying only helps when the problem is transient; it does not fix a design or classification problem by itself.

---

## Q115. Your scheduling agent uses get_available_slots(date, provider_id) to retrieve open appointment times, then book_appointment(provider_id, slot_time, patient_id) to reserve a slot. tickets show that 15% of booking attempts fall with "slot no longer available" because another user booked the slot between the availability check and the booking call.

How should you refactor these tools?

**A.** Add a hold_slot(provider_id, slot_time) tool that creates a 60 second temporary reservation, requiring the agent to call it between checking availability and booking.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Keep both tools but add retry logic to the agent's system prompt, instructing it to call get_available_slots again and select a different time if booking fails.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** Modify book_appointment to return detailed failure information including currently available alternative slots when the requested slot is unavailable, enabling the agent to retry with a different time.
> This is incorrect because retrying by itself does not resolve the underlying cause unless the failure is clearly transient.

**D. [✔]** Combine both tools into a single find_and_book_appointment that atomically checks availability and books, returning either the confirmed booking or available alternatives.
> The best approach is to Combine both tools into a single find_and_book_appointment that atomically checks availability and books, returning either the confirmed booking or available alternatives. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

---

## Q116. Production monitoring shows your search_catalog tool fails 12% of the time: 8% are network timeouts that succeed when immediately retried, while 4% are query syntax errors from malformed user-provided filters that never succeed regardless of retry attempts. Currently, both error types are returned to the agent identically, causing it to waste turns retrying syntax errors and telling users to "try again later" for timeouts.

How should you modify the tool's error handling?

**A. [✔]** Implement automatic retry with backoff for network timeouts inside the tool; return syntax errors immediately with parameter validation details.
> The best approach is to Implement automatic retry with backoff for network timeouts inside the tool; return syntax errors immediately with parameter validation details. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

**B.** Add few-shot examples to your system prompt demonstrating how to distinguish network errors from syntax errors and handle each case appropriately.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**C.** Apply exponential backoff retry logic to all errors uniformly, returning a generic "service temporarily unavailable" message after max retries are exhausted.
> Retrying only helps when the problem is transient; it does not fix a design or classification problem by itself.

**D.** Return all errors with a retryable boolean flag and error type details.
> Retrying only helps when the problem is transient; it does not fix a design or classification problem by itself.

---

## Q117. Your document extraction tool uses ML models to extract invoice fields (vendor, amount, date). The models return confidence scores (0.0-1.0) for each extracted field. In production, you observe: (1) the agent proceeds with low-confidence extractions that are incorrect 23% of the time, and (2) the agent requests unnecessary human review for 31% of extractions that were actually correct.

How should you restructure the tool's output?

**A.** Return fields with their raw confidence scores and add detailed few-shot examples to your system prompt demonstrating how to interpret different confidence ranges and when to request human review.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**B.** Compute an aggregate extraction quality score across all fields and return it alongside the extracted values. Include a text summary describing the overall extraction reliability.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Return fields with confidence scores, plus a requires_review boolean computed using your tested confidence thresholds, along with a review_reasons array explaining which fields triggered review.
> The best approach is to Return fields with confidence scores, plus a requires_review boolean computed using your tested confidence thresholds, along with a review_reasons array explaining which fields triggered review. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Return fields organized into verified and needs_verification objects based on confidence thresholds.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q118. Your agent includes an update_game_score tool that accepts game_date (string), home_team (string), and away_team (string) parameters. Production logs reveal recurring issues: the agent uses team nicknames instead of official names, applies inconsistent date formats, and selects the wrong game when teams have rematches in the same season.

What tool interface change would effectively prevent these errors?

**A. [✔]** Replace the three parameters with a single game_id parameter and a separate search_games lookup tool that returns matching game IDs.
> The best approach is to Replace the three parameters with a single game_id parameter and a separate search_games lookup tool that returns matching game IDs. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

**B.** Add a season parameter to disambiguate rematches, and add a confirm_before_update flag that returns the resolved game details for the agent to verify before the score is committed.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C.** Add enum constraints listing valid team names for both team parameters, and add a regex pattern enforcing ISO 8601 format for the date parameter.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**D.** Add detailed examples to the tool description showing the required date format and complete list of official team names.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

---

## Q119. You've configured the system so that all four subagents have access to the complete set of 18 tools. During testing, agents frequently call tools outside their specialization—the synthesis agent attempts web searches, and the report generator tries to analyze documents.

What is the primary cause of this poor tool selection behavior?

**A.** The agents' role descriptions in their system prompts conflict with having access to tools outside that role.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B. [✔]** Choosing from 18 tools instead of 4-5 relevant ones increases decision complexity beyond reliable selection thresholds.
> The best approach is to Choosing from 18 tools instead of 4-5 relevant ones increases decision complexity beyond reliable selection thresholds. This reduces tool-selection mistakes by making the decision surface clearer and better aligned with the agent's task.

**C.** The tool definitions consume too much context window space, leaving insufficient room for task content.
> It does not reduce the ambiguity that is causing the agent to pick the wrong tool in the first place.

**D.** The coordinator cannot track which capabilities each subagent has, leading to misrouted tasks.
> It does not reduce the ambiguity that is causing the agent to pick the wrong tool in the first place.

---

## Q120. You've documented API error handling conventions in a CLAUDE.md file at your project root, specifying that endpoint handlers should use a custom ApiError class. After several sessions, you notice Claude Code sometimes follows these conventions and sometimes uses generic try/catch blocks with string messages. The inconsistency appears random across different coding sessions.

What's the most efficient first diagnostic step?

**A. [✔]** Run /memory to check which memory files are loaded and verify your CLAUDE.md is included.
> The best approach is to Run /memory to check which memory files are loaded and verify your CLAUDE.md is included. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

**B.** Create path-specific rules in claude/rules/handlers.md with YAML frontmatter scoping the error handling instructions to your API handler files.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** Add more detailed code examples to your CLAUDE.md showing the exact ApiError usage pattern for different endpoint types.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**D.** Search for conflicting instructions in ~/.claude/CLAUDE.md or ~/.claude/rules/ that might override your project conventions.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

---

## Q121. Your CI pipeline performs security-focused code reviews on approximately 50 PRs daily, currently costing $150/day using the synchronous API. Reviews are non-blocking—developers merge after tests pass and address findings in follow-up commits. You're evaluating the Message Batches API for its 50% cost reduction.

What factor most determines whether batch processing is appropriate for this use case?

**A.** Whether your result processing can handle reviews arriving in a different order than submitted.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Whether reducing per-review latency from 30-60 seconds to near-instant matters for your workflow.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Whether review feedback arriving up to 24 hours after PR creation remains actionable.
> The Message Batches API is asynchronous — most batches finish within 1 hour but can take up to 24 hours — so the decisive suitability factor is latency tolerance: whether review findings delivered up to 24 hours after PR creation are still actionable in a non-blocking, merge-then-fix workflow. Batching increases latency (B is backwards), results are correlated via custom_id so ordering is a non-issue (D), and single-request structuring (A) is secondary to the latency question.

**D.** Whether you can structure each review as a single request without multi-turn refinement.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q122. After a 40-minute session helping plan a dinner party, the conversation has grown to 78,000 tokens. The history includes: (1) the user mentioning a guest has a severe shellfish allergy, (2) measurements for scaling recipes to 8 servings, (3) the user's clarification that "room temperature butter" means 68°F in their kitchen, and (4) general back-and-forth about meal timing and presentation. You need to implement context management before the window limit is reached.

What approach best balances information preservation with token reduction?

**A.** Summarize the entire conversation history into a concise summary capturing main topics discussed, then append new messages going forward.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B.** Implement a sliding window retaining only the most recent 20,000 tokens relying on users to re-state important information when relevant.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**C. [✔]** Extract critical structured data (allergies, serving counts, user-defined terms) into a compact reference section, summarize general discussion, and retain recent exchanges verbatim.
> The best approach is to Extract critical structured data (allergies, serving counts, user-defined terms) into a compact reference section, summarize general discussion, and retain recent exchanges verbatim. This manages context more deliberately so the model keeps the most important information available without depending on brittle long-history recall.

**D.** Store the full conversation externally and use semantic search to retrieve relevant portions for each turn, loading only matching segments into context.
> Dumping the full transcript adds noise and makes it harder for the next actor to find the key facts quickly.

---

## Q123. Your resource allocation tool returns a simple acknowledgment message after provisioning is requested. Users frequently approve allocations and immediately ask "how much did that cost?" or "which project was that?" - indicating they confirmed without understanding the request.

What tool design change would most effectively address this?

**A.** Add a user_acknowledged: boolean parameter that must be set true, with instructions for the agent to only set it after the user explicitly confirms they reviewed the details
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B. [✔]** Return structured data including cost estimate, target project, resource specifications, and impact summary in the tool response
> The best approach is to Return structured data including cost estimate, target project, resource specifications, and impact summary in the tool response. This preserves the link between conclusions and supporting evidence, which is the key requirement in the scenario.

**C.** Implement a 60-second hold before execution completes, allowing users time to review pending allocations and cancel if needed
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Add a detail_level parameter with options "minimal" or "comprehensive" that controls how much context the agent presents in confirmations
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q124. Your search products tool queries an external catalog API that returns paginated results (50 items per request). Production logs show queries frequently match 200+ products, and the design that auto-fetches all pages causes 15-20 second delays.

How should you redesign the pagination handling?

**A.** Create separate search products and fetch more results tools for pagination.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B. [✔]** Return the first page with total match count and cursor for additional pages.
> The best approach is to Return the first page with total match count and cursor for additional pages. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**C.** Implement server-side relevance ranking and return only the top 50 most relevant items.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Add a max pages parameter (default: 2) that controls how many pages are fetched internally.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q125. Your MCP server implements a check_availability tool that queries an external calendar API. During testing, you encounter three error conditions: (1) the tool is called with a malformed request, missing the required user_email parameter (2) the calendar API returns a 404 because the specified user doesn't exist in the calendar system (3) the calendar API returns a 503 because the service is temporarily unavailable.

How should each error be reported according to MCP's error handling design?

**A.** Report all three as tool results with isError: true
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B. [✔]** Report error 1 as a JSON-RPC protocol error, report errors 2 and 3 as tool results with isError: true
> The best approach is to Report error 1 as a JSON-RPC protocol error, report errors 2 and 3 as tool results with isError: true. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

**C.** Report all three as JSON-RPC protocol errors.
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**D.** Report errors 1 and 2 as JSON-RPC protocol errors, report error 3 as a tool result with isError: true
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

---

## Q126. Your system has been running for 3 weeks and human reviewers have corrected 847 extractions. Analysis reveals a recurring pattern: when recipes use informal measurements like "a handful" or "a splash," the model either invents specific amounts or leaves fields empty—accounting for 23% of all corrections.

How should you use this feedback to improve extraction accuracy?

**A.** Implement a post-processing layer that uses pattern matching to detect informal measurement phrases in source text and automatically populate values when the extraction is empty.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Update your JSON schema to add a "measurement_type" enum field (precise/informal).
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**C. [✔]** Add few-shot examples to your prompt demonstrating correct handling of informal measurements— extracting them verbatim rather than converting or omitting them.
> The best approach is to Add few-shot examples to your prompt demonstrating correct handling of informal measurements— extracting them verbatim rather than converting or omitting them. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Fine-tune the model on the 847 corrected extractions.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q127. "You're the Lead Data Scientist/Engineer on a critical project. Something is not completely right with technical details or the data, and it negative impacts expected outputs. They need to independently develop both approaches to evaluation data... 

How do you manage this scenario?"

**A.** Start two fresh sessions, having each re-read the relevant source files before beginning.
> Starting over throws away useful context that the scenario is trying to preserve, so it adds cost without solving the underlying problem.

**B.** Export the analysis session's key findings to a file, then create two new sessions that reference this file.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Resume the analysis session with fork_session enabled, creating a separate branch for each testing strategy.
> The best approach is to Resume the analysis session with fork_session enabled, creating a separate branch for each testing strategy. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Continue in the original session, developing end-to-end tests first, then snapshot tests sequentially.
> Handling both paths sequentially misses the point of keeping the branches separate and makes comparison or independent exploration harder.

---

## Q128. Your automated reviewer uses a single prompt covering security issues, API design, and business logic correctness. Your evaluation suite shows strong recall findings (82%) but poor recall for business logic edge cases in quiz scoring (34%). When you add few-shot examples of logic bugs to the prompt, logic recall is 41% but API design recall drops to 68%. 

How should you address this trade-off to improve detection across both categories?

**A.** Provide the full repository as context instead of just the changed files and surrounding code, giving the model deeper visibility into business logic.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Upgrade to a more capable model tier, since its stronger reasoning will handle both concern types in a single prompt and eliminate the recall trade-off.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C. [✔]** Split the review into separate focused prompts - one for security and API design, another for business logic - each with dedicated examples, then combine findings before posting.
> The best approach is to Split the review into separate focused prompts - one for security and API design, another for business logic - each with dedicated examples, then combine findings before posting. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Replace the few-shot examples with a detailed checklist of specific logic edge cases to verify, such as division-by-zero in score calculation or grading thresholds.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

---

## Q129. Your code review assistant needs to analyze pull requests and provide feedback on three aspects: code style compliance, potential security issues, and documentation completeness. Each aspect requires reading files, running analysis tools, and generating a report section. The review process follows the same three-step workflow for every PR.

Which task decomposition pattern is most appropriate for this workflow?

**A.** Routing—classify each PR by type (feature, bugfix, refactor) first, then route to different review prompts optimized for that category.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B.** Orchestrator-workers—have a central LLM analyze each PR to dynamically determine which checks are needed, then delegate to specialized worker LLMs for each identified subtask.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Prompt chaining—break the review into sequential steps where each aspect (style, security, documentation) is analyzed separately, with outputs combined in a final synthesis step.
> The scenario explicitly states the review "follows the same three-step workflow for every PR," which per Anthropic's "Building Effective Agents" guidance is the textbook case for the prompt chaining workflow: a fixed, predictable sequence of subtasks each handled by a focused prompt, then synthesized. Orchestrator-workers (D) is only warranted when the needed subtasks vary unpredictably per input, and routing (B) applies when inputs fall into distinct categories needing different handling—neither fits a fixed, identical workflow.

**D.** Single comprehensive prompt—include all instructions in one prompt and let the model handle all three aspects simultaneously.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

---

## Q130. After the web search and document analysis subagents complete their tasks, the coordinator needs to spawn the synthesis subagent to synthesize the findings.

What is the correct approach for providing the synthesis subagent with the information it needs?

**A.** Provide the subagent with tool definitions that allow it to request outputs from other subagents via callbacks
> This adds coordination overhead and is not justified unless the work is clearly separable into independent subtasks.

**B.** Spawn the subagent with only a brief task description, relying on automatic context inheritance from the coordinator
> It does not make the coordination boundary clearer, so the workflow would still be fragile or inefficient.

**C. [✔]** Pass reference identifiers and configure the subagent with read access to a shared memory store where other subagents deposited their results
> Anthropic's multi-agent best practice is for subagents to deposit their full outputs as artifacts in external/shared storage and pass lightweight references, so the synthesis subagent reads the prior results directly rather than receiving lossy or token-heavy copies through prompts. Callbacks between subagents (A) and automatic context inheritance (D) don't exist in this architecture, and inlining complete findings into the prompt (B) bloats context and risks information loss.

**D.** Include the complete findings from both subagents directly in the synthesis subagent's prompt
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

---

## Q131. Developer Productivity An engineer asks the agent to find all files in the monorepo that import the @company/auth package to understand how authentication is used across services.

Which built-in tool is most appropriate for this task?

**A.** Read, starting with package.json files to trace dependency declarations
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**B.** Bash, to execute find . -type d -name "*auth*" and explore matching directories
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Glob, to find files with "auth" in their filename or path
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D. [✔]** Grep, to search for the import statement pattern across file contents
> The task is to find every file whose contents contain an import of @company/auth, which is a content- search problem — exactly what the built-in Grep tool (ripgrep-based) is designed for. Glob and find/Bash only match filenames or directory names, which would miss the many importing files that don't have "auth" in their path, and reading package.json files only shows declared dependencies, not actual usage sites.

---

## Q132. Your MCP server includes archive_file(file_id) and delete_file(file_id) tools. Production logs show the agent calls delete_file when users ask to "remove old backups," policy requires archiving backup files. Both tools currently have minimal descriptions: "Archives a file" and "Deletes a file." 

Which change most directly improves tool selection?

**A.** Implement server-side validation that rejects delete_file calls for files tagged as backups, returning an error message suggesting archive_file.
> It does not reduce the ambiguity that is causing the agent to pick the wrong tool in the first place.

**B.** Add few-shot examples to the system prompt demonstrating that requests involving "backup" or "old" should use archive_file.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**C. [✔]** Expand tool descriptions to clarify use cases, adding guidance like "Do not use for backup files" to delete_file.
> The best approach is to Expand tool descriptions to clarify use cases, adding guidance like "Do not use for backup files" to delete_file. This reduces tool-selection mistakes by making the decision surface clearer and better aligned with the agent's task.

**D.** Add a confirmation step that requires users to type "CONFIRM DELETE" before delete_file executes.
> It does not reduce the ambiguity that is causing the agent to pick the wrong tool in the first place.

---

## Q133. Your CRM agent's delete_contact tool handles requests like "delete the duplicate entry for Acme Corp." The database contains similarly named records (e.g., "Acme Corp," "Acme Corporation," "ACME Corp Inc."), and analytics show 8% of deletions are reversed within 24 hours due to misidentified records. Users have also complained that the current multi-step confirmation flow adds too much friction to routine cleanup tasks.

Which approach most effectively reduces the error rate while maintaining workflow efficiency?

**A.** Require users to supply the exact record ID from the CRM Interface rather than using natural language references to contact names.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B.** Implement soft-delete with a 30-day recovery window so users can undo mistakes without slowing down the deletion workflow.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C.** Deploy automated duplicate detection that identifies and merges probable duplicates, removing the need for manual deletion requests.
> Leaving the choice on auto still keeps the critical decision in the same place that is already failing.

**D. [✔]** Present matched records with differentiating fields and require single-click confirmation of the intended target before executing deletion.
> The best approach is to Present matched records with differentiating fields and require single-click confirmation of the intended target before executing deletion. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

---

## Q134. Your team is extracting structured data from 50,000 legacy legal contracts under a two-week deadline. Initial testing with 500 sample documents shows 82% pass JSON schema first attempt, while the remaining 18% fall due to diverse issues—missing required fields, malformed dates, and incorrectly identified parties. Documents that fail typically need refinements targeting their specific failure modes before extraction succeeds.

Which batch processing strategy is the most cost-efficient while still meeting the deadline?

**A.** Use the real-time API for all 50,000 documents since the batch API's 24-hour processing window creates unacceptable deadline risk.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**B.** Process 2,000 sample documents via real time API to identify failure patterns and refine prompts, then batch process all 50,000 with the optimized prompts.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** Split documents into 10 sequential batches of 5,000 each, analysing results and refining prompts between batches to improve extraction quality progressively.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D. [✔]** Submit all 50,000 documents via batch API, then submit failed extractions in successive batches— refining prompts between each batch—until all documents pass validation.
> The best approach is to Submit all 50,000 documents via batch API, then submit failed extractions in successive batches— refining prompts between each batch—until all documents pass validation. This is the most reliable way to keep the output aligned with the required structure and reduce downstream parsing or validation failures.

---

## Q135. After deploying an updated system prompt that improves response quality, users with multi-session conversations spanning several weeks report that the assistant now contradicts its earlier statements and has a noticeably different communication style. New users don't experience these issues.

What's the best approach to resolve this?

**A. [✔]** Version system prompts and associate each conversation with the prompt version under which it started, applying updates only to new conversations.
> The best approach is to Version system prompts and associate each conversation with the prompt version under which it started, applying updates only to new conversations. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**B.** Add instructions to the new system prompt directing the assistant to maintain consistency with any prior statements in the conversation history.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** Regenerate summaries of existing conversations using the new prompt and replace the stored histories to align past context with current behavior.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D.** Add a transition message when sessions resume explaining that the assistant has been updated and behavior may differ.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q136. Evaluation shows 94% extraction accuracy on short meeting transcripts (<30 minutes) but only 68% on longer transcripts (>60 minutes) where discussions meander and key information is scattered throughout. Transcripts of both lengths fit within the model's context window.

What pattern most effectively improves accuracy on complex, lengthy documents?

**A.** Upgrade to a more capable model tier for the extraction task
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B. [✔]** Split lengthy transcripts Into chunks, extract from each chunk separately, then merge and deduplicate the results.
> The best approach is to Split lengthy transcripts Into chunks, extract from each chunk separately, then merge and deduplicate the results. This manages context more deliberately so the model keeps the most important information available without depending on brittle long-history recall.

**C.** Add few-shot examples demonstrating correct extraction from lengthy meetings with scattered Information.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**D.** Add a pre-extraction step where the model summarizes key discussions and conclusions before performing structured extraction.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q137. You're implementing a complex graph traversal algorithm with specific performance requirements and edge cases to handle (disconnected nodes, cycles, weighted edges). You want to structure your workflow for efficient iterative refinement with Claude.

What approach will most effectively enable progressive improvement across multiple iterations?

**A.** Provide Claude with a reference implementation from documentation, then ask it to rewrite the code to match your codebase style and add the required edge case handling, comparing outputs against the reference.
> Documentation may give useful background, but it is not a reliable way to discover every real caller or usage path in code.

**B.** Have Claude extensively research the algorithm and create a detailed implementation plan using extended thinking, then implement the complete solution based on that plan.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Write a test suite covering expected behavior, edge cases, and performance requirements before implementation. Ask Claude to write code that passes the tests, then iterate by sharing test failures with each refinement request.
> The best approach is to Write a test suite covering expected behavior, edge cases, and performance requirements before implementation. Ask Claude to write code that passes the tests, then iterate by sharing test failures with each refinement request. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Provide Claude with a detailed natural language specification of the algorithm, including all requirements and edge cases. Review each output manually and provide descriptive feedback on what behavior needs to change.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q138. Your infrastructure-as-code repository includes Terraform modules (/terraform/), Kubernetes manifests (/kubernetes/), and CI/CD pipeline scripts (/pipelines/). Each requires different conventions, but your single root CLAUDE.md has grown to 500+ lines. When developers work on Kubernetes files, Terraform-specific rules load into context unnecessarily, consuming tokens. 

What is the best approach to reorganize so only relevant guidance loads when editing specific file types?

**A.** Split content into subdirectory CLAUDE.md files (/terraform/CLAUDE.md, /kubernetes/CLAUDE.md), so Claude loads directory-specific guidance.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B.** Keep the root CLAUDE.md and use @path/to/import syntax to modularly include tool-specific guidance files from separate documents.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**C.** Restructure the root CLAUDE.md into clearly labeled sections with headers (e.g., "## Terraform Conventions"), improving organization and readability.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**D. [✔]** Create files in .claude/rules/ with YAML frontmatter path-scoping (e.g., paths: ["terraform/**/*"]), loading rules only when editing matching files.
> The best approach is to Create files in .claude/rules/ with YAML frontmatter path-scoping (e.g., paths: ["terraform/**/*"]), loading rules only when editing matching files. This manages context more deliberately so the model keeps the most important information available without depending on brittle long-history recall.

---

## Q139. After expanding the agent's MCP tools with delivery-specific capabilities (check_delivery_status, contact_driver, issue_credit, apply_promo_code, update_delivery_address, reschedule_delivery), the total tool count has grown from 4 to 10. Your evaluation suite shows tool selection accuracy has dropped to 71%. Log analysis reveals the majority of errors involve the agent selecting between semantically overlapping tools- calling issue_credit when process_refund is correct, and calling check_delivery_status when lookup_order already returns the needed data.

Which approach structurally eliminates the semantic overlaps that are being logged as the error source?

**A.** Split the tools across two sub-agents - a "financial resolution" agent with process_refund, issue_credit, and apply_promo_code, and a "delivery" agent with the remaining delivery tools - with a coordinator routing between them.
> It does not reduce the ambiguity that is causing the agent to pick the wrong tool in the first place.

**B. [✔]** Consolidate semantically overlapping tools-merge issue_credit and process_refund into a single resolve_compensation tool with an optional include_tracking flag.
> The best approach is to Consolidate semantically overlapping tools-merge issue_credit and process_refund into a single resolve_compensation tool with an optional include_tracking flag. This reduces tool-selection mistakes by making the decision surface clearer and better aligned with the agent's task.

**C.** Enable the tool search tool with defer_loading on the six new tools, keeping the original four always loaded, so the agent dynamically calls it when needed.
> It does not reduce the ambiguity that is causing the agent to pick the wrong tool in the first place.

**D.** Add few-shot examples to the system prompt demonstrating correct selection for each ambiguous tool pair, such as showing when issue_credit or process_refund is appropriate.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

---

## Q140. After expanding the agent's MCP tools with delivery-specific capabilities [apply_promo_code, update_delivery_address, reconcile_delivery], the total tool count has grown from 1 to 7. We have observed that the agent now shows tool selection accuracy has dropped from 86% to 71%. Log analysis reveals the majority of errors involve the agent selecting between semantically overlapping tools — calling issue_credit when process_refund was correct, and calling check_delivery_status when looking order_allready_returns_the_needed_data.

Which approach structurally eliminates the semantic overlap identified in the error source?

**A. [✔]** Consolidate semantically overlapping tools – merge issue_credit and process_refund into a single handle_promotions tool with an action parameter and fold check_delivery_status into lookup_order with an optional include_tracking flag.
> The best approach is to Consolidate semantically overlapping tools – merge issue_credit and process_refund into a single handle_promotions tool with an action parameter and fold check_delivery_status into lookup_order with an optional include_tracking flag. This reduces tool-selection mistakes by making the decision surface clearer and better aligned with the agent's task.

**B.** Add few-shot examples to the system prompt demonstrating correct selection for each ambiguous tool, such as showing when issue_credit applies versus when process_refund is appropriate.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**C.** Enable the tool search tool with defer_loading on the six new tools, keeping the original two always loaded, so the agent dynamically discovers specialized tools only when needed.
> It does not reduce the ambiguity that is causing the agent to pick the wrong tool in the first place.

**D.** Split the tools across two sub-agents — a 'financial resolution' agent with issue_credit, process_refund, return_order, and apply_promo_code and a 'delivery operations' agent with the remaining delivery tools — with a coordinating routing between them.
> It does not reduce the ambiguity that is causing the agent to pick the wrong tool in the first place.

---

## Q141. Your order management system requires tools for three distinct operations: issuing refunds (requires amount and reason), canceling orders (requires reason), and res (requires shipping address). Each operation shares an order id parameter but has different additional requirements. You notice during testing that with your current frequently omits required parameters or includes irrelevant ones.

What design change will most effectively improve parameter accuracy?

**A.** Keep one unified tool with a nested operation object parameter whose internal structure varies by operation type, documented in the tool description.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** Keep one unified tool with all parameters marked optional, but add few-shot examples in the system prompt showing correct parameter combinations for each operation.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

**C. [✔]** Split into three separate tools (each defining only the parameters required for that specific operation.
> The best approach is to Split into three separate tools (each defining only the parameters required for that specific operation. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Keep one unified tool but add JSON Schema if-then-else conditionals to enforce that parameters like amount are required only when the operation type is "refund".
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

---

## Q142. Your fitness coaching assistant uses a system prompt with detailed conditional logic: "If the user mentions being a beginner, provide step-by-step form instructions. If they use term 'progressive overload' or 'superset', respond concisely. If they ask about injury history, always recommend consulting a physician." During evaluation, you find the assistant correct explicit expertise declarations but struggles when users don't clearly state their level-often defaulting to overly detailed responses regardless of contextual cues like technical terms.

Which change to the system prompt would most directly address this failure to pick up on implicit expertise signals?

**A.** Add an explicit instruction for the model to ask a clarifying question about experience level whenever the user's expertise isn't immediately clear from their first message.
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B.** Add more conditional branches to cover additional expertise signals, such as "If user mentions specific rep ranges or asks about periodization, treat as advanced."
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**C.** Implement a pre-conversation intake that asks users to rate their experience level, then inject that rating into the system prompt as context for all subsequent responses.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D. [✔]** Replace most conditionals with a general principle: "Adapt explanation depth to match user expertise, mirroring their terminology." Keep only the safety-critical conditional abou consultations.
> The best approach is to Replace most conditionals with a general principle: "Adapt explanation depth to match user expertise, mirroring their terminology." Keep only the safety-critical conditional abou consultations. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

---

## Q143. You're building a security scanning workflow. 

When engineers need to locate all occurrences of a dangerous function like eval() across a large codebase, which tool should your agent use for content search?

**A. [✔]** Use Grep to search for the pattern "eval(" across all files in the codebase.
> Grep is the purpose-built content-search tool (ripgrep-based) for finding patterns inside file contents across a large codebase, which is exactly what locating all eval( call sites requires. Glob only matches file names, reading entry files and tracing imports doesn't scale or guarantee coverage, and ls -R | grep only matches file names, not file contents.

**B.** Use Bash to run ls -R | grep eval to recursively list files containing eval.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**C.** Use Glob with a pattern like /*eval* to find files, then Read each matching file.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Read the project's main entry file and follow import statements to trace where eval might be used.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q144. Your test generation produces unit tests for new code, but reviews show 55% are low-value: trivial assertions that only verify functions don't throw exceptions, tests duplicating existing coverage, or tests ignoring your team's fixture conventions.

How do you reduce the rate of low-value tests being generated in the first place?

**A.** Restrict test generation to directories where historical quality metrics show higher acceptance rates, disabling it for areas where generated tests consistently require heavy editing.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B. [✔]** Document testing standards in CLAUDE.md including valuable test criteria, available fixtures with intended use cases, and examples distinguishing meaningful behavioral tests from trivial assertions.
> The question explicitly asks how to reduce low-value tests "being generated in the first place," which means fixing the upstream cause: Claude lacks context about what the team considers a valuable test. Documenting testing standards, fixture usage, and good-vs-trivial examples in CLAUDE.md gives Claude that context at generation time, whereas A and D only filter bad output after the fact and B avoids the problem rather than solving it.

**C.** Implement a two-phase generation where a second Claude call scores each test against quality criteria, filtering out low-scoring tests before presenting results to developers.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Add post-generation coverage analysis that automatically filters out any generated test that doesn't increase line coverage beyond what existing tests provide.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q145. Your expense reimbursement agent processes employee requests using a process reimbursement tool. Company policy requires that reimbursements above $500 must be approved before funds are disbursed. 

The agent handles hundreds of requests daily, and you need the threshold enforcement to be tamper-proof regardless of how the agent is prompted ensures the $500 approval threshold cannot be bypassed?

**A.** Implement the threshold check in a PreToolUse hook that inspects the amount parameter before process reimbursement executes. If the amount exceeds $500, the hook modifies the context to add a requires approval: true flag, which the tool checks before disbursing.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B. [✔]** The process reimbursement tool accepts amount and details, and internally enforces the threshold; amounts <$500 are auto-disbursed and the tool returns a success confirmation. Amounts >$500 cause the tool to create a pending approval request and return a status indicating manager review is pending.
> The best approach is to The process reimbursement tool accepts amount and details, and internally enforces the threshold; amounts <$500 are auto-disbursed and the tool returns a success confirmation. Amounts >$500 cause the tool to create a pending approval request and return a status indicating manager review is pending. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**C.** The process reimbursement tool accepts an approved by manager parameter. The system prompt instructs the agent to only set this to true after confirming that a manager approved the request. A nightly audit script reviews all reimbursements where approved by manager was set to true.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D.** Provide two tools: auto reimburse (hard-coded limit of $500) and manager approval. Include detailed system prompt instructions telling the agent to check the amount and use the appropriate tool. Add a Post ToolUse hook that logs which tool was called for auditing.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

---

## Q146. Your portfolio value tool returns the total value of a user's investment portfolio. You're deciding between returning a structured JSON object with explicit fields versus returning information as a formatted text string.

What is the primary advantage of using structured output with defined fields?

**A.** JSON schemas automatically validate that the underlying API returned correct data before the agent processes it.
> Leaving the choice on auto still keeps the critical decision in the same place that is already failing.

**B. [✔]** The agent can reliably extract specific values without parsing free form text, reducing errors in subsequent operations.
> The best approach is to The agent can reliably extract specific values without parsing free form text, reducing errors in subsequent operations. This is the most reliable way to keep the output aligned with the required structure and reduce downstream parsing or validation failures.

**C.** Structured JSON consumes significantly fewer tokens than natural language, substantially reducing API costs.
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**D.** Structured JSON is processed deterministically by the model, significantly improving accuracy when extracting values.
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

---

## Q147. Performance analysis reveals your context is composed of accumulated RAG results from all previous queries, which is crowding out conversation history and causing coherence degradation after 15+ turns.

Which approach best addresses this issue?

**A. [✔]** Implement a sliding window for RAG results from the last 2-3 queries while preserving conversation history
> The best approach is to Implement a sliding window for RAG results from the last 2-3 queries while preserving conversation history. This manages context more deliberately so the model keeps the most important information available without depending on brittle long-history recall.

**B.** Shift context budget to favor RAG results while reducing conversation history allocation
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**C.** Implement semantic deduplication to identify and remove redundant information across the accumulated RAG results and conversation turns
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**D.** Compress all RAG results into a consolidated summary document that updates incrementally after each retrieval
> Collapsing everything into one path reduces precision and usually makes the system harder to control, not easier.

---

## Q148. Your team frequently migrates React components to Vue. You've written a step-by-step workflow for Claude Code to follow during each migration, and you want every developer on the team to invoke it by typing /migrate-component. The workflow should stay in sync as the team iterates on it.

Where should you place the skill file?

**A.** In ~/.claude/skills/migrate-component/SKILL.md on each developer's machine
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** In the project's .claude/settings.json using a skillOverrides entry to register and define the workflow
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**C. [✔]** In .claude/skills/migrate-component/SKILL.md at the project root, committed to version control
> The best approach is to In .claude/skills/migrate-component/SKILL.md at the project root, committed to version control. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** As a detailed instruction block in the project's root CLAUDE.md file
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q149. The system processes product reviews using tool use with a defined schema: rating (integer 1-5), pros (string array), cons (string array), and overall_sentiment (enum: positive, negative, mixed). Testing reveals two issues with brief or ambiguous reviews (~20% of the dataset): (1) for reviews like "Great product!", Claude fabricates specific pros and cons rather than indicating this information isn't explicitly stated, and (2) for sarcastic reviews like "Well that was... interesting", Claude picks sentiment arbitrarily since there's no option for ambiguous cases.

What schema modification best addresses both issues?

**A.** Add an extraction_confidence field (0.0-1.0) for each value, and filter outputs where any confidence falls below a threshold.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**B.** Allow null values for pros/cons, and add "unclear" to the sentiment enum.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**C.** Make pros and cons optional fields, and add "neutral" and "unclear" to the sentiment enum.
> That approach is too brittle for a case where the output has to stay consistently aligned with a required structure.

**D. [✔]** Allow empty arrays for pros/cons as valid output, and add "unclear" to the sentiment enum.
> The best approach is to Allow empty arrays for pros/cons as valid output, and add "unclear" to the sentiment enum. This is the most reliable way to keep the output aligned with the required structure and reduce downstream parsing or validation failures.

---

## Q150. Production logs show that when the agent handles complex billing disputes requiring 6+ tool calls, it sometimes exhausts its max_turns limit after gathering data and before completing resolution or escalating. The team's goal is to guarantee that every customer interaction ends with either a completed resolution or a human escalation, regardless of how the agent loop terminates.

Which approach achieves this guarantee?

**A.** Split the workflow into two sequential agent invocations — a first agent gathers information via get_customer and lookup_order, then the second agent uses that data and handles process_refund or escalate_to_human, each with separate turn budgets.
> Escalation is too early here because the scenario is asking for a better system behavior, not a handoff as the primary fix.

**B. [✔]** Add orchestration-layer code that checks the agent's outcome after each loop termination - if the loop ended without a completed resolution or escalation, programmatically call escalate_to_human with the accumulated conversation context and tool results.
> The best approach is to Add orchestration-layer code that checks the agent's outcome after each loop termination - if the loop ended without a completed resolution or escalation, programmatically call escalate_to_human with the accumulated conversation context and tool results. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**C.** Add system prompt instructions telling the agent to call escalate_to_human with a summary of its findings whenever it determines it cannot resolve the dispute.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D.** Implement a pre-tool-use hook that counts tool invocations and terminates the loop with an automatic escalation once the agent reaches 80% of its remaining actions.
> This still leaves the critical decision to model discretion, which is exactly what the scenario says is failing.

---

## Q151. A developer uses Claude Code to refactor a function during their development session. Before committing, they ask the same Claude session to review the code for issues. Later, a separate automated CI review catches several bugs that the same-session review missed.

What best explains this discrepancy?

**A.** The CI review uses a more specific prompt tailored for catching bugs, while the developer's request was too general
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B.** The extended session length caused the context window to fill with conversation history, leaving less room for thorough analysis
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** Claude retains context about its prior reasoning in the session, making it less likely to question its own decisions
> The best approach is to Claude retains context about its prior reasoning in the session, making it less likely to question its own decisions. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** The CI environment has access to the full codebase context while the local session only sees the current file
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q152. You've configured your Claude agent with three MCP servers: one for git operations, one for Jira ticket management, and one for documentation search.

When a user asks the agent to "create a branch for JIRA- 123 and add documentation links to the ticket," how does the agent access tools across these servers?

**A.** The agent automatically selects the most relevant server based on the request and loads only that server's tools.
> Leaving the choice on auto still keeps the critical decision in the same place that is already failing.

**B. [✔]** Tools from all configured MCP servers are discovered at connection time and available simultaneously to the agent.
> The best approach is to Tools from all configured MCP servers are discovered at connection time and available simultaneously to the agent. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**C.** You must specify which MCP server to use for each turn, and the agent can only access one server's tools at a time.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** The agent queries each server sequentially to determine which handles each tool, routing calls based on tool name prefixes.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q153. An engineer submits two requests: • Request A: "Rename the getUserData function to fetchUserProfile everywhere it's used." • Request B: "Improve error handling throughout the data processing module—add try/catch blocks, meaningful error messages, and ensure failures don't silently corrupt data."

For which request does specifying an explicit multi-phase workflow (such as analyze propose implement with review) most improve outcome quality?

**A.** Both requests benefit equally
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**B. [✔]** Request B, the error handling task
> Request B is open-ended and judgment-heavy — "improve error handling" requires analyzing current behavior, deciding where try/catch belongs, and choosing meaningful messages, so an explicit analyze propose implement-with-review workflow materially raises quality and catches bad design before code changes. Request A is a mechanical, well-defined rename that a simple find-and-replace-style execution handles fine, so the multi-phase structure adds little.

**C.** Neither request benefits significantly
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

**D.** Request A, the function rename task
> It still leaves the failure too ambiguous, so the agent would have little basis for choosing the right recovery action.

---

## Q154. During initial testing of the automated review pipeline, you notice that reviews on large PRs (50+ changed files) sometimes take over 20 minutes and cost $8-12 per run due to extensive agentic loops — Claude reads files, runs analysis tools, and iterates many times. Your team needs each invocation to abort once it reaches a fixed iteration count and a fixed dollar amount, enforced by Claude Code itself rather than the surrounding job runner.

Which configuration change directly enforces both of those per-invocation caps?

**A. [✔]** Add --max-turns 10 --max-budget-usd 2.00 to the claude -p invocation to cap iterations and spend.
> The required controls are native per-invocation limits inside Claude Code itself: one that caps the number of agentic turns and one that caps dollar spend for that run. Using those built-in runtime limits is the direct way to stop oversized reviews without depending on external job settings or indirect cost reductions.

**B.** Set --permission-mode dontAsk to auto-deny any tool permission requests not in the explicitly allowed set.
> This still leaves the critical decision to model discretion, which is exactly what the scenario says is failing.

**C.** Set timeout-minutes: 5 on the GitHub Actions job step and monitor per-run costs via the Anthropic Console usage dashboard.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Switch the --model flag to a smaller, cheaper model so each iteration uses fewer tokens and lower per- call cost.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q155. Your update_user_profile tool accepts a user_id (required) and an optional fields_to_update object. In testing, Claude frequently omits user_id or passes incorrectly structured data.

What is most critical for helping Claude understand what parameter values to provide?

**A.** Strict JSON Schema type constraints marking user_id as required and defining fields_to_update as an object type
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**B.** Verbose parameter names encoding format hints, such as user_id_string_uuid_format
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Detailed error responses explaining why invalid parameter values were rejected
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D. [✔]** Clear parameter descriptions explaining expected format, such as "user_id : UUID of the user to update (required)"
> The best approach is to Clear parameter descriptions explaining expected format, such as "user_id : UUID of the user to update (required)". This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

---

## Q156. Your conversation history includes two types of content: persistent story elements (character backgrounds, plot structure, world rules) that must remain consistent throughout, and extensive brainstorming discussion that's mostly ephemeral. After 40+ turns, you're hitting context limits and users report the assistant "forgets" established character traits, breaking narrative consistency.

Which approach best ensures persistent story elements remain available to the model while reclaiming context space?

**A.** Apply a sliding-window approach keeping only the most recent 25 turns, relying on the model to infer earlier context from recent discussion flow.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B. [✔]** Separate persistent story elements into a retained "story bible" section at context start, applying trimming or summarization only to brainstorming discussion.
> The best approach is to Separate persistent story elements into a retained "story bible" section at context start, applying trimming or summarization only to brainstorming discussion. This manages context more deliberately so the model keeps the most important information available without depending on brittle long-history recall.

**C.** Store all history in a vector database and retrieve semantically similar passages for each new message, replacing conversation history with retrieved chunks.
> That adds infrastructure or indirection, but the question is really about choosing a simpler coordination pattern that fits the current workflow.

**D.** Summarize the entire conversation history into a condensed synopsis every 20 turns, replacing the full history to free up tokens.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

---

## Q157. Users frequently refine their search criteria mid-conversation. You notice a pattern: when users say things like "Actually, let's raise the budget to $650K" or "I'd prefer a condo now instead of a house," the assistant sometimes continues referencing the original preferences in later responses—even though the updates are clearly present in the conversation history. Context usage is only at 35% capacity.

Which solution most reliably ensures the model uses the current preferences?

**A.** Implement conversation pruning to remove turns containing outdated preferences, ensuring only current ones remain in context.
> It does not preserve the right information in the right form, so it fails to solve the real context-management problem.

**B. [✔]** Maintain a structured state object with current preferences, update it on changes, and include it in each request.
> The best approach is to Maintain a structured state object with current preferences, update it on changes, and include it in each request. This manages context more deliberately so the model keeps the most important information available without depending on brittle long-history recall.

**C.** Add system prompt instructions emphasizing that the model should always prioritize the most recently stated preferences over earlier ones.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**D.** Include few-shot examples showing the assistant correctly acknowledging and applying preference changes in responses.
> Examples may improve behavior at the margin, but they do not address the deeper control or architecture issue behind this failure.

---

## Q158. After deploying automated code review, developers report that approximately 35% of flagged findings are false positives falling into consistent patterns: style suggestion contradicting team conventions, security warnings for patterns safe in your deployment context, and performance suggestions that would degrade your specific use case. You want to reduce false positives while maintaining the ability to catch genuine issues.

Which approach best enables the model to generalize its judgment to novel code patterns it hasn't seen before?

**A. [✔]** Include few-shot examples in your prompt showing annotated code snippets that distinguish acceptable patterns from genuine issues in each category.
> The best approach is to Include few-shot examples in your prompt showing annotated code snippets that distinguish acceptable patterns from genuine issues in each category. This manages context more deliberately so the model keeps the most important information available without depending on brittle long-history recall.

**B.** Add instructions to your system prompt to "be conservative," "only flag definite issues," and "consider that some patterns may be intentional."
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** Implement post-processing that uses keyword matching to filter out findings containing terms like "convention," "context-dependent," or "trade-off."
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**D.** Create a comprehensive written specification of all patterns that should not be flagged, then include this full documentation in the system prompt.
> Documentation may give useful background, but it is not a reliable way to discover every real caller or usage path in code.

---

## Q159. You are setting up a non-interactive automated code review pipeline using Claude Code. You want Claude to analyze a pulled Git diff (git diff) against the main branch and apply a custom set of code review instructions. However, you notice that when you run the pipeline, Claude only looks at the raw diff text itself and completely stops using its file-reading or code navigation tools. As a result, it fails to inspect the broader codebase repository context, which is critical because the diff modifies a core function called by many other external modules.

Which change to the CLI invocation will cause Claude to read related files in the repository while still successfully applying your custom review instructions?

**A.** Stop piping the diff via stdin and instead embed the diff contents inside the prompt string, so Claude Code treats the invocation as an agentic session rather than a stream-processing one.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**B.** Remove --system-prompt entirely and place the review instructions in a CLAUDE.md file at the repo root, since --system-prompt is incompatible with tool use under -p.
> Prompt wording alone is not enough here, because the scenario needs a stronger structural mechanism than instructions by themselves can provide.

**C.** Keep --system-prompt and add --allowedTools "Read, Glob, Grep" so that the non-interactive mode permits file system tools that it otherwise disables.
> Surface-level searching is too narrow here because the task depends on richer structural understanding than simple text matching provides.

**D. [✔]** Replace --system-prompt with --append-system-prompt so your review instructions are added to Claude Code's default prompt instead of overwriting the built-in guidance for using file-reading and code navigation tools.
> The best approach is to Replace --system-prompt with --append-system-prompt so your review instructions are added to Claude Code's default prompt instead of overwriting the built-in guidance for using file-reading and code navigation tools. This gives the agent clearer signals about the failure so it can choose the right recovery action instead of retrying blindly or escalating too early.

---

## Q160. Your development team is using Claude Code to automate test generation across a large codebase. However, developers are frequently rejecting the generated test suites because Claude creates a high volume of trivial assertions or tests that merely maximize line coverage without validating meaningful behavioral logic or edge cases. You want to guide Claude to generate high-quality, production-ready tests directly without introducing high latency or modifying the core pipeline script.

Which strategy best ensures that high-quality, meaningful tests are generated in the first place?

**A. [✔]** Document testing standards in CLAUDE.md including valuable test criteria, available fixtures with intended use cases, and examples distinguishing meaningful behavioral tests from trivial assertions.
> The best approach is to Document testing standards in CLAUDE.md including valuable test criteria, available fixtures with intended use cases, and examples distinguishing meaningful behavioral tests from trivial assertions. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**B.** Add post-generation coverage analysis that automatically filters out any generated test that doesn't increase line coverage beyond what existing tests provide.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C.** Implement a two-phase generation where a second Claude call scores each test against quality criteria, filtering out low-scoring tests before presenting results to developers.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**D.** Restrict test generation to directories where historical quality metrics show higher acceptance rates, disabling it for areas where generated tests consistently require heavy editing.
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q161. Your music discovery assistant should consistently maintain an enthusiastic tone, explain its reasoning for each recommendation, and ask clarifying questions to better understand user preferences. You want this behavior to persist reliably across all user interactions.

Where should you define these behavioral guidelines?

**A.** In the first assistant message, instructing Claude to follow these guidelines going forward
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**B.** In environmental variables that your application passes to the API client
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

**C. [✔]** In the system prompt
> The best approach is to In the system prompt. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Prepended to each user message before sending to the API
> It sounds plausible, but it does not solve the specific failure mode or constraint the scenario is focused on.

---

## Q162. Your team is configuring MCP servers in Claude Code. You want to add a shared venue lookup server that all team members should have access to, and you personally want to add an experimental music playlist server that only you are testing.

Which configuration approach correctly applies MCP server scopes?

**A.** Add both servers to the project-level .mcp.json file
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**B.** Add venue server to ~/.claude.json and playlist server to .mcp.json
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

**C. [✔]** Add venue server to .mcp.json and playlist server to ~/.claude.json
> The best approach is to Add venue server to .mcp.json and playlist server to ~/.claude.json. This most directly addresses the failure or constraint described in the scenario and is more reliable than weaker, more ambiguous alternatives.

**D.** Add both servers to your local ~/.claude.json
> This still relies on fragile text-generation behavior rather than enforcing the structure in a more reliable way.

---

# Part 2 — Scenario-Based Practical Test (60 questions)

Source: [paullarionov/claude-certified-architect](https://github.com/paullarionov/claude-certified-architect) — `practical_test_en.html` (community-built, MIT-style open repo, organized around the 6 official exam scenario types). Checked for overlap against Part 1 (162 questions): highest text-similarity match was 49%, so no duplicates — all 60 are additional, distinct content.

Correct answer marked with `[✔]`.

---

### Scenario: Multi-agent Research System

## Q163. A document analysis agent discovers that two credible sources contain directly contradictory statistics for a key metric: a government report states 40% growth, while an industry analysis states 12%. Both sources look credible, and the discrepancy could materially affect the research conclusions. How should the document analysis agent handle this situation most effectively?

**Which approach is most effective?**

**A.** Apply credibility heuristics to pick the most likely correct number, finish analysis with that value, and add a footnote mentioning the discrepancy.
**B.** Include both numbers in the analysis output without marking them as conflicting, letting the synthesis agent decide which to use based on broader context.
**C.** Stop analysis and immediately escalate to the coordinator, asking it to decide which source is more authoritative before continuing.
**D. [✔]** Complete analysis with both numbers, explicitly annotate the conflict with source attribution, and let the coordinator decide how to reconcile the data before passing to synthesis.

> This approach preserves separation of responsibilities: the analysis agent completes its core work without blocking, preserves both conflicting values with clear attribution, and correctly passes reconciliation to the coordinator, which has broader context.

---

## Q164. The web-search and document-analysis agents have completed their tasks and returned results to the coordinator. What is the next step for creating an integrated research report?

**Which next step is most appropriate?**

**A.** Each agent sends its results directly to the report-writing agent, bypassing the coordinator.
**B.** The document analysis agent requests web-search results and merges them internally.
**C. [✔]** The coordinator passes both sets of results to the synthesis agent for a unified integration.
**D.** The coordinator concatenates the raw outputs from both agents and returns them as the final result.

> In a coordinator–subagent architecture, the coordinator forwards both result sets to the synthesis agent for centralized integration, preserving control and ensuring high-quality merging.

---

## Q165. A document analysis subagent frequently fails when processing PDF files: some have corrupted sections that trigger parsing exceptions, others are password-protected, and sometimes the parsing library hangs on large files. Currently, any exception immediately terminates the subagent and returns an error to the coordinator, which must decide whether to retry, skip, or fail the whole task. This causes excessive coordinator involvement in routine error handling. What architectural improvement is most effective?

**Which improvement is most effective?**

**A.** Create a dedicated error-handling agent that monitors all failures via a shared queue and decides recovery actions, sending restart commands directly to subagents.
**B.** Configure the subagent to always return partial results with a success status, embedding error details in metadata; the coordinator treats all responses as successful.
**C.** Make the coordinator validate all documents before sending them to the subagent, rejecting documents that might cause failures.
**D. [✔]** Implement local recovery in the subagent for transient failures and escalate to the coordinator only errors it cannot resolve, including attempted steps and partial results.

> Handle errors at the lowest level capable of resolving them. Local recovery reduces coordinator workload while still escalating truly unrecoverable issues with full context and partial progress.

---

## Q166. After running the system on “AI impact on creative industries,” you observe that every subagent completes successfully: the web-search agent finds relevant articles, the document analysis agent summarizes them correctly, and the synthesis agent produces coherent text. However, final reports cover only visual art and completely miss music, literature, and film. In the coordinator logs, you see it decomposed the topic into three subtasks: “AI in digital art,” “AI in graphic design,” and “AI in photography.” What is the most likely root cause?

**What is the most likely root cause?**

**A.** The synthesis agent lacks instructions to detect coverage gaps.
**B.** The document analysis agent filters out non-visual sources due to overly strict relevance criteria.
**C. [✔]** The coordinator’s task decomposition is too narrow, assigning subagents work that does not cover all relevant areas.
**D.** The web-search agent’s queries are insufficient and should be broadened to cover more sectors.

> The coordinator decomposed a broad topic only into visual-art subtasks, missing music, literature, and film entirely. Since subagents executed their assignments correctly, the narrow decomposition is the obvious root cause.

---

## Q167. The web-search subagent returns results for only 3 of 5 requested source categories (competitor sites and industry reports succeed, but news archives and social feeds time out). The document analysis subagent successfully processes all provided documents. The synthesis subagent must produce a summary from mixed-quality upstream inputs. Which error-propagation strategy is most effective?

**Which error-propagation strategy is most effective?**

**A.** Continue synthesis using only successful sources and produce an output without mentioning which data was unavailable.
**B.** The synthesis subagent returns an error to the coordinator, triggering a full retry or task failure due to incomplete data.
**C.** The synthesis subagent asks the coordinator to retry timed-out sources with a longer timeout before starting synthesis.
**D. [✔]** Structure the synthesis output with coverage annotations that indicate which conclusions are well-supported and where gaps exist due to unavailable sources.

> Coverage annotations implement graceful degradation with transparency, preserving value from completed work while propagating uncertainty to enable informed decisions about confidence.

---

## Q168. The document analysis subagent encounters a corrupted PDF file that it cannot parse. When designing the system’s error handling, what is the most effective way to handle this failure?

**Which approach is most effective?**

**A. [✔]** Return an error with context to the coordinator agent, allowing it to decide how to proceed.
**B.** Silently skip the corrupted document and continue processing the remaining files to avoid interrupting the workflow.
**C.** Automatically retry parsing the document three times with exponential backoff before reporting a failure.
**D.** Throw an exception that terminates the entire research workflow.

> Returning an error with context to the coordinator is the most effective approach because it lets the coordinator make an informed decision—skip the file, try an alternative parsing method, or notify the user—while maintaining visibility into the failure.

---

## Q169. Production logs show a persistent pattern: requests like “analyze the uploaded quarterly report” are routed to the web-search agent 45% of the time instead of the document analysis agent. Reviewing tool definitions, you find that the web-search agent has a tool `analyze_content` described as “analyzes content and extracts key information,” while the document analysis agent has a tool `analyze_document` described as “analyzes documents and extracts key information.” How should you fix the misrouting problem?

**How should you fix the misrouting problem?**

**A.** Add a pre-routing classifier that detects whether the user refers to uploaded files or web content before the coordinator decides on delegation.
**B. [✔]** Rename the web-search tool to `extract_web_results` and update its description to “processes and returns information retrieved from web search and URLs.”
**C.** Add few-shot examples to the coordinator prompt showing correct routing: “User uploads a quarterly report → document analysis agent” and “User asks about a web page → web-search agent.”
**D.** Expand the document analysis tool description with usage examples like “Use for uploaded PDFs, Word docs, and spreadsheets,” leaving the web-search tool unchanged.

> Renaming the web-search tool to `extract_web_results` and updating its description to explicitly reference web search and URLs directly removes the root cause by eliminating semantic overlap between the two tool names and descriptions. This makes each tool’s purpose unambiguous, enabling the coordinator to reliably distinguish document analysis from web search.

---

## Q170. A colleague proposes that the document analysis agent should send its results directly to the synthesis agent, bypassing the coordinator. What is the main advantage of keeping the coordinator as the central hub for all communication between subagents?

**What is the main advantage of keeping the coordinator as the central hub?**

**A. [✔]** The coordinator can observe all interactions, handle errors uniformly, and decide what information each subagent should receive.
**B.** The coordinator batches multiple requests to subagents, reducing total API calls and overall latency.
**C.** Routing through the coordinator enables automatic retry logic that direct inter-agent calls cannot support.
**D.** Subagents use isolated memory, and direct communication would require complex serialization that only the coordinator can perform.

> The coordinator pattern provides centralized visibility into all interactions, uniform error handling across the system, and fine-grained control over what information each subagent receives—these are the primary advantages of a star-shaped communication topology.

---

## Q171. The web-search subagent times out while researching a complex topic. You need to design how information about this failure is returned to the coordinator. Which error-propagation approach best enables intelligent recovery?

**Which error-propagation approach best enables intelligent recovery?**

**A. [✔]** Return structured error context to the coordinator including the failure type, the query executed, any partial results, and potential alternative approaches.
**B.** Catch the timeout within the subagent and return an empty result set marked as successful.
**C.** Implement automatic exponential-backoff retries inside the subagent, only returning a generic “search unavailable” status after exhausting retries.
**D.** Propagate the timeout exception directly to the top-level handler, terminating the entire research workflow.

> Returning structured error context—including failure type, executed query, partial results, and alternative approaches—gives the coordinator everything needed to make intelligent recovery decisions (e.g., retry with a modified query or continue with partial results). It preserves maximum context for informed coordination-level decision-making.

---

## Q172. In your system design, you gave the document analysis agent access to a general-purpose tool `fetch_url` so it could download documents by URL. Production logs show this agent now frequently downloads search engine results pages to perform ad hoc web search—behavior that should be routed through the web-search agent—causing inconsistent results. Which fix is most effective?

**Which fix is most effective?**

**A. [✔]** Replace `fetch_url` with a `load_document` tool that validates that URLs point to document formats.
**B.** Remove `fetch_url` from the document analysis agent and route all URL fetching through the coordinator to the web-search agent.
**C.** Implement filtering that blocks `fetch_url` calls to known search engine domains while allowing other URLs.
**D.** Add instructions to the document analysis agent prompt that `fetch_url` should only be used to download document URLs, not to search.

> Replacing a general-purpose tool with a document-specific tool that validates URLs against document formats fixes the root cause by constraining capability at the interface level. This follows the principle of least privilege, making undesired search behavior impossible rather than merely discouraged.

---

## Q173. While researching a broad topic, you observe that the web-search agent and the document analysis agent investigate the same subtopics, leading to substantial duplication in their outputs. Token usage nearly doubles without a proportional increase in research breadth or depth. What is the most effective way to address this?

**What is the most effective way to address this?**

**A.** Allow both agents to finish in parallel, then have the coordinator deduplicate overlapping results before passing them to the synthesis agent.
**B. [✔]** The coordinator explicitly partitions the research space before delegating, assigning each agent distinct subtopics or source types.
**C.** Implement a shared-state mechanism where agents log their current focus area so other agents can dynamically avoid duplication during execution.
**D.** Switch to sequential execution where document analysis runs only after web search completes, using web-search results as context to avoid duplication.

> Having the coordinator explicitly partition the research space before delegating is most effective because it addresses the root cause—unclear task boundaries—before any work begins. It preserves parallelism while preventing duplicated effort and wasted tokens.

---

## Q174. During research, the web-search subagent queries three source categories with different outcomes: academic databases return 15 relevant papers, industry reports return “0 results,” and patent databases return “Connection timeout.” When designing error propagation to the coordinator, which approach enables the best recovery decisions?

**Which approach enables the best recovery decisions?**

**A.** Aggregate the results into a single success-percentage metric (e.g., “67% source coverage”) with detailed logs available on demand.
**B.** Report both “timeout” and “0 results” as failures requiring coordinator intervention.
**C.** Retry transient failures internally and report only persistent errors.
**D. [✔]** Distinguish access failures (timeout) that require a retry decision from valid empty results (“0 results”) that represent successful queries.

> A timeout (access failure) and “0 results” (valid empty result) are semantically different outcomes requiring different responses. Distinguishing them allows the coordinator to retry the patent database while accepting the industry reports “0 results” as a valid, informative finding.

---

## Q175. Production monitoring shows inconsistent synthesis quality. When aggregated results are ~75K tokens, the synthesis agent reliably cites information from the first 15K tokens (web-search headlines/snippets) and the last 10K tokens (document analysis conclusions), but often misses critical findings in the middle 50K tokens—even when they directly answer the research question. How should you restructure the aggregated input?

**How should you restructure the aggregated input?**

**A.** Summarize all subagent outputs to under 20K tokens before aggregation to keep content within the model’s reliable processing range.
**B.** Stream subagent results to the synthesis agent incrementally, processing web-search results first to completion, then adding document analysis results.
**C. [✔]** Place a key-findings summary at the start of the aggregated input and organize detailed results with explicit section headings for easier navigation.
**D.** Implement rotation that alternates which subagent’s results appear first across research tasks to ensure both sources get equal top positioning over time.

> Putting a key-findings summary at the start leverages primacy effects so critical information sits in the most reliably processed position. Adding explicit section headings throughout helps the model navigate and attend to mid-input content, directly mitigating the “lost in the middle” phenomenon.

---

## Q176. In testing, the combined output of the web-search agent (85K tokens including page content) and the document analysis agent (70K tokens including chains of thought) totals 155K tokens, but the synthesis agent performs best with inputs under 50K tokens. Which solution is most effective?

**Which solution is most effective?**

**A. [✔]** Modify upstream agents to return structured data (key facts, quotes, relevance scores) instead of verbose content and reasoning.
**B.** Add an intermediate summarization agent that condenses findings before passing them to synthesis.
**C.** Have the synthesis agent process findings in sequential batches, maintaining state between calls.
**D.** Store findings in a vector database and give the synthesis agent search tools to query during its work.

> Modifying upstream agents to return structured data fixes the root cause by reducing token volume at the source while preserving essential information. It avoids passing bulky page content and reasoning traces that inflate tokens without improving the synthesis step.

---

## Q177. In testing, you observe that the synthesis agent often needs to verify specific claims while merging results. Currently, when verification is needed, the synthesis agent returns control to the coordinator, which calls the web-search agent and then re-invokes synthesis with the results. This adds 2–3 extra loops per task and increases latency by 40%. Your assessment shows 85% of these verifications are simple fact checks (dates, names, stats) and 15% require deeper research. Which approach most effectively reduces overhead while preserving system reliability?

**Which approach is most effective?**

**A.** Give the synthesis agent access to all web-search tools so it can handle any verification need directly without coordinator loops.
**B.** Have the synthesis agent accumulate all verification needs and return them as a batch to the coordinator at the end, which then sends them all to the web-search agent at once.
**C.** Have the web-search agent proactively cache extra context around each source during initial research in anticipation of synthesis needing verification.
**D. [✔]** Give the synthesis agent a limited-scope `verify_fact` tool for simple checks, while routing complex verifications through the coordinator to the web-search agent.

> A limited-scope fact-verification tool lets the synthesis agent handle 85% of simple checks directly, eliminating most loops, while preserving the coordinator delegation path for the 15% of complex verifications. This applies least privilege while significantly reducing latency.

---

### Scenario: Claude Code for Continuous Integration

## Q178. Your CI pipeline runs the Claude Code CLI (in `--print` mode) using CLAUDE.md to provide project context for code review, and developers generally find the reviews substantive. However, they report that integrating findings into the workflow is difficult—Claude outputs narrative paragraphs that must be manually copied into PR comments. The team wants to automatically post each finding as a separate inline PR comment at the relevant place in code, which requires structured data with file path, line number, severity level, and suggested fix. Which approach is most effective?

**Which approach is most effective?**

**A.** Add an “Output Format for Review” section to CLAUDE.md with examples of structured findings so Claude learns the expected format from project context.
**B. [✔]** Use the CLI flags `--output-format json` and `--json-schema` to enforce structured findings, then parse the output to post inline comments via the GitHub API.
**C.** Include explicit formatting instructions in the review prompt requiring each finding to follow a parseable template like `[FILE:path] [LINE:n] [SEVERITY:level] ...`.
**D.** Keep narrative review format but add a summarization step that uses Claude to generate a structured JSON summary of findings.

> Using `--output-format json` with `--json-schema` enforces structured output at the CLI level, guaranteeing well-formed JSON with the required fields (file path, line number, severity, suggested fix) that can be reliably parsed and posted as inline PR comments via the GitHub API. It leverages built-in CLI capabilities designed specifically for structured output.

---

## Q179. Your team uses Claude Code for generating code suggestions, but you notice a pattern: non-obvious issues—performance optimizations that break edge cases, cleanups that unexpectedly change behavior—are only caught when another team member reviews the PR. Claude’s reasoning during generation shows it considered these cases but concluded its approach was correct. Which approach directly addresses the root cause of this self-check limitation?

**Which approach directly addresses the root cause?**

**A. [✔]** Run a second independent instance of Claude Code to review the changes without access to the generator’s reasoning.
**B.** Enable extended thinking mode for the generation stage to allow more thorough deliberation before producing suggestions.
**C.** Add explicit self-review instructions to the generation prompt asking Claude to critique its own suggestions before finalizing output.
**D.** Include full test files and documentation in prompt context so Claude better understands expected behavior during generation.

> A second independent Claude Code instance without access to the generator’s reasoning directly addresses the root cause by avoiding confirmation bias. This “fresh eyes” perspective mirrors human peer review, where another reviewer catches issues the author rationalized.

---

## Q180. Your code review component is iterative: Claude analyzes the changed file, then may request related files (imports, base classes, tests) via tool calls to understand context before providing final feedback. Your application defines a tool that lets Claude request file contents; Claude calls the tool, gets results, and continues analysis. You’re evaluating batch processing to reduce API cost. What is the primary technical limitation when considering batch processing for this workflow?

**What is the primary technical limitation?**

**A.** Batch processing does not include correlation IDs to map outputs back to input requests.
**B. [✔]** The asynchronous model cannot execute tools mid-request and return results for Claude to continue analysis.
**C.** The Batch API does not support tool definitions in request parameters.
**D.** The batch processing latency of up to 24 hours is too slow for pull request feedback, although the workflow would otherwise function.

> A “fire-and-forget” asynchronous Batch API model has no mechanism to intercept a tool call during a request, execute the tool, and return results for Claude to continue analysis. This is fundamentally incompatible with iterative tool-calling workflows that require multiple tool request/response rounds within a single logical interaction.

---

## Q181. Your CI/CD system runs three Claude-based analyses: (1) fast style checks on every PR that block merging until completion, (2) comprehensive weekly security audits of the entire codebase, and (3) nightly test-case generation for recently changed modules. The Message Batches API offers 50% savings but processing can take up to 24 hours. You want to optimize API cost while maintaining an acceptable developer experience. Which combination correctly matches each task to an API approach?

**Which combination is correct?**

**A.** Use the Message Batches API for all three tasks to maximize 50% savings, configuring the pipeline to poll for batch completion.
**B. [✔]** Use synchronous calls for PR style checks; use the Message Batches API for weekly security audits and nightly test generation.
**C.** Use synchronous calls for all three tasks for consistent response times, relying on prompt caching to reduce costs across workloads.
**D.** Use synchronous calls for PR style checks and nightly test generation; use the Message Batches API only for weekly security audits.

> PR style checks block developers and require immediate responses via synchronous calls, while weekly security audits and nightly test generation are scheduled tasks with flexible deadlines that can tolerate up to a 24-hour batch window—capturing 50% savings for both.

---

## Q182. Your automated reviews find real issues, but developers report the feedback is not actionable. Findings include phrases like “complex ticket routing logic” or “potential null pointer” without specifying what exactly to change. When you add detailed instructions like “always include concrete fix suggestions,” the model still produces inconsistent output—sometimes detailed, sometimes vague. Which prompting technique most reliably produces consistently actionable feedback?

**Which prompting technique is most reliable?**

**A.** Further refine instructions with more explicit requirements for each part of the feedback format (location, issue, severity, proposed fix).
**B.** Expand the context window to include more surrounding codebase so the model has enough information to propose concrete fixes.
**C.** Implement a two-pass approach where one prompt identifies issues and a second generates fixes, allowing specialization.
**D. [✔]** Add 3–4 few-shot examples showing the exact required format: identified issue, location in code, concrete fix suggestion.

> Few-shot examples are the most effective technique for achieving consistent output format when instructions alone produce variable results. Providing 3–4 examples that show the exact desired structure (issue, location, concrete fix) gives the model a concrete pattern to follow, which is more reliable than abstract instructions.

---

## Q183. Your CI pipeline includes two Claude-based code review modes: a pre-merge-commit hook that blocks PR merge until completion, and a “deep analysis” that runs overnight, polls for batch completion, and posts detailed suggestions to the PR. You want to reduce API cost using the Message Batches API, which offers 50% savings but requires polling and can take up to 24 hours. Which mode should use batch processing?

**Which mode should use batch processing?**

**A.** Only the pre-merge-commit hook.
**B. [✔]** Only the deep analysis.
**C.** Both modes.
**D.** Neither mode.

> Deep analysis is an ideal candidate for batch processing because it already runs overnight, tolerates delay, and uses a polling model before publishing results—matching the asynchronous, polling-based architecture of the Message Batches API while capturing 50% savings.

---

## Q184. Your automated review analyzes comments and docstrings. The current prompt instructs Claude to “check that comments are accurate and up to date.” Findings often flag acceptable patterns (TODO markers, simple descriptions) while missing comments describing behavior the code no longer implements. What change addresses the root cause of this inconsistent analysis?

**What change addresses the root cause?**

**A.** Include `git blame` data so Claude can identify comments that predate recent code changes.
**B.** Add few-shot examples of misleading comments to help the model recognize similar patterns in the codebase.
**C.** Filter TODO, FIXME, and descriptive comment patterns before analysis to reduce noise.
**D. [✔]** Specify explicit criteria: flag comments only when the behavior they claim contradicts the code’s actual behavior.

> Explicit criteria—flagging comments only when claimed behavior contradicts actual code behavior—directly addresses the root cause by replacing a vague instruction with a precise definition of what constitutes a problem. This reduces false positives on acceptable patterns and misses of truly misleading comments.

---

## Q185. Your automated code review system shows inconsistent severity ratings—similar issues like null pointer risks are rated “critical” in some PRs but only “medium” in others. Developer surveys show growing distrust—many start dismissing findings without reading because “half are wrong.” High-false-positive categories erode trust in accurate categories. Which approach best restores developer trust while improving the system?

**Which approach best restores developer trust?**

**A. [✔]** Temporarily disable high-false-positive categories (style, naming, documentation) and keep only high-precision categories while improving prompts.
**B.** Keep all categories enabled but display confidence scores with each finding so developers can decide what to investigate.
**C.** Keep all categories enabled and add few-shot examples to improve accuracy for each category over the next few weeks.
**D.** Apply a uniform strictness reduction across all categories to bring the overall false-positive rate down.

> Temporarily disabling high-false-positive categories immediately stops trust erosion by removing noisy findings that cause developers to dismiss everything, while preserving value from high-precision categories like security and correctness. It also creates space to improve prompts for problematic categories before re-enabling them.

---

## Q186. Your automated review generates test-case suggestions for each PR. Reviewing a PR that adds course completion tracking, Claude suggests 10 test cases, but developer feedback shows that 6 duplicate scenarios already covered by the existing test suite. What change most effectively reduces duplicate suggestions?

**What change is most effective?**

**A. [✔]** Include the existing test file in context so Claude can determine what scenarios are already covered.
**B.** Reduce the requested number of suggestions from 10 to 5, assuming Claude prioritizes the most valuable cases first.
**C.** Add instructions directing Claude to focus exclusively on edge cases and error conditions rather than success paths.
**D.** Implement post-processing that filters suggestions whose descriptions match existing test names via keyword overlap.

> Including the existing test file fixes the root cause of duplication: Claude can only avoid suggesting already-covered scenarios if it knows what tests already exist. This gives Claude the information needed to propose genuinely new, valuable tests.

---

## Q187. After an initial automated review identifies 12 findings, a developer pushes new commits to address issues. Re-running review produces 8 findings, but developers report that 5 duplicate previous comments on code that was already fixed in the new commits. What is the most effective way to eliminate this redundant feedback while maintaining thoroughness?

**What is the most effective way to eliminate redundant feedback?**

**A.** Run review only when the PR is created and in the final pre-merge state, skipping intermediate commits.
**B.** Add a post-processing filter that removes findings that match previous ones by file paths and issue descriptions before posting comments.
**C.** Restrict review scope to files changed in the most recent push, excluding files from earlier commits.
**D. [✔]** Include previous review findings in context and instruct Claude to report only new or still-unresolved issues.

> Including prior review findings in context lets Claude distinguish new problems from those already addressed in recent commits. This preserves review thoroughness while using Claude’s reasoning to avoid redundant feedback on fixed code.

---

## Q188. Your pipeline script runs `claude "Analyze this pull request for security issues"`, but the job hangs indefinitely. Logs show Claude Code is waiting for interactive input. What is the correct approach to run Claude Code in an automated pipeline?

**What is the correct approach?**

**A.** Add a `--batch` flag: `claude --batch "Analyze this pull request for security issues"`.
**B. [✔]** Add the `-p` flag: `claude -p "Analyze this pull request for security issues"`.
**C.** Redirect stdin from `/dev/null`: `claude "Analyze this pull request for security issues" < /dev/null`.
**D.** Set the environment variable `CLAUDE_HEADLESS=true` before running the command.

> The `-p` (or `--print`) flag is the documented way to run Claude Code non-interactively. It processes the prompt, prints the result to stdout, and exits without waiting for user input—ideal for CI/CD pipelines.

---

## Q189. A pull request changes 14 files in an inventory tracking module. A single-pass review that analyzes all files together produces inconsistent results: detailed feedback on some files but shallow comments on others, missed obvious bugs, and contradictory feedback (a pattern is flagged in one file but identical code is approved in another file in the same PR). How should you restructure the review?

**How should you restructure the review?**

**A.** Run three independent full-PR review passes and flag only issues that appear in at least two of the three runs.
**B. [✔]** Split into focused passes: review each file individually for local issues, then run a separate integration-oriented pass to examine cross-file data flows.
**C.** Require developers to split large PRs into smaller submissions of 3–4 files before running automated review.
**D.** Switch to a larger model with a bigger context window so it can pay sufficient attention to all 14 files in one pass.

> Focused per-file passes address the root cause—attention dilution—by ensuring consistent depth and reliable local issue detection. A separate integration-oriented pass then covers cross-file concerns such as dependency and data-flow interactions.

---

## Q190. Your automated code review averages 15 findings per pull request, and developers report a 40% false-positive rate. The bottleneck is investigation time: developers must click into each finding to read Claude’s rationale before deciding whether to fix or dismiss it. Your CLAUDE.md already contains comprehensive rules for acceptable patterns, and stakeholders rejected any approach that filters findings before developers see them. What change best addresses investigation time?

**What change best addresses investigation time?**

**A. [✔]** Require Claude to include its rationale and confidence estimate directly in each finding.
**B.** Add a post-processor that analyzes finding patterns and automatically suppresses those that match historical false-positive signatures.
**C.** Categorize findings as “blocking issues” vs “suggestions,” with different review requirements by level.
**D.** Configure Claude to show only high-confidence findings, filtering uncertain flags before developers see them.

> Including rationale and confidence directly in each finding reduces investigation time by letting developers quickly triage without opening each finding. It satisfies the “no filtering” constraint because all findings remain visible while accelerating developer decision-making.

---

## Q191. Analysis of your automated code review shows large differences in false-positive rates by finding category: security/correctness findings have 8% false positives, performance findings 18%, style/naming findings 52%, and documentation findings 48%. Developer surveys show growing distrust—many start dismissing findings without reading because “half are wrong.” High-false-positive categories erode trust in accurate categories. Which approach best restores developer trust while improving the system?

**Which approach best restores developer trust?**

**A. [✔]** Temporarily disable high-false-positive categories (style, naming, documentation) and keep only high-precision categories while improving prompts.
**B.** Keep all categories enabled but display confidence scores with each finding so developers can decide what to investigate.
**C.** Keep all categories enabled and add few-shot examples to improve accuracy for each category over the next few weeks.
**D.** Apply a uniform strictness reduction across all categories to bring the overall false-positive rate down.

> Temporarily disabling high-false-positive categories immediately stops trust erosion by removing noisy findings that cause developers to dismiss everything, while preserving value from high-precision categories like security and correctness. It also creates space to improve prompts for problematic categories before re-enabling them.

---

## Q192. Your team wants to reduce API costs for automated analysis. Currently, synchronous Claude calls support two workflows: (1) a blocking pre-merge check that must complete before developers can merge, and (2) a technical debt report generated overnight for review the next morning. Your manager proposes moving both to the Message Batches API to save 50%. How should you evaluate this proposal?

**How should you evaluate this proposal?**

**A.** Move both to batch processing with fallback to synchronous calls if batches take too long.
**B.** Move both workflows to batch processing with status polling to verify completion.
**C. [✔]** Use batch processing only for technical debt reports; keep synchronous calls for pre-merge checks.
**D.** Keep synchronous calls for both workflows to avoid issues with batch result ordering.

> Message Batches API processing can take up to 24 hours with no latency SLA, which is acceptable for overnight technical debt reports but unacceptable for blocking pre-merge checks where developers wait. This matches each workflow to the right API based on latency requirements.

---

### Scenario: Code Generation with Claude Code

## Q193. You asked Claude Code to implement a function that transforms API responses into an internal normalized format. After two iterations, the output structure still doesn’t match expectations—some fields are nested differently and timestamps are formatted incorrectly. You described requirements in prose, but Claude interprets them differently each time.

**Which approach is most effective for the next iteration?**

**A.** Write a JSON schema describing the expected output structure and validate Claude’s output against it after each iteration.
**B. [✔]** Provide 2–3 concrete input-output examples showing the expected transformation for representative API responses.
**C.** Rewrite requirements with more technical precision, specifying exact field mappings, nesting rules, and timestamp format strings.
**D.** Ask Claude to explain its current understanding of the requirements to identify where interpretations diverge.

> Concrete input-output examples remove ambiguity inherent in prose descriptions by showing Claude the exact expected transformation results. This directly addresses the root cause—misinterpretation of textual requirements—by providing unambiguous patterns for field nesting and timestamp formatting.

---

## Q194. You need to add Slack as a new notification channel. The existing codebase has clear, established patterns for email, SMS, and push channels. However, Slack’s API offers fundamentally different integration approaches—incoming webhooks (simple, one-way), bot tokens (support delivery confirmation and programmatic control), or Slack Apps (two-way events, requires workspace approval). Your task says “add Slack support” without specifying integration method or requiring advanced features like delivery tracking.

**How should you approach this task?**

**A.** Start in direct execution mode using incoming webhooks to match the existing one-way notification pattern.
**B. [✔]** Switch to planning mode to explore integration options and architectural implications, then present a recommendation before implementation.
**C.** Start in direct execution mode by scaffolding a Slack channel class using existing patterns, deferring the integration method decision.
**D.** Start in direct execution mode using a bot-token approach to ensure delivery confirmation is possible.

> Slack integration has multiple valid approaches with significantly different architectural implications, and requirements are ambiguous. Planning mode lets you evaluate trade-offs among webhooks, bot tokens, and Slack Apps and align on an approach before implementation.

---

## Q195. Your CLAUDE.md file has grown to 400+ lines containing coding standards, testing conventions, a detailed PR review checklist, deployment instructions, and database migration procedures. You want Claude to always follow coding standards and testing conventions, but apply PR review, deploy, and migration guidance only when doing those tasks.

**Which restructuring approach is most effective?**

**A.** Move all guidance into separate Skills files organized by workflow type, leaving only a brief project description in CLAUDE.md.
**B.** Keep everything in CLAUDE.md but use `@import` syntax to organize into separately maintained files by category.
**C.** Split CLAUDE.md into files under `.claude/rules/` with path-bound glob patterns so each rule loads only for the relevant file types.
**D. [✔]** Keep universal standards in CLAUDE.md and create Skills for workflow-specific guidance (PR review, deploy, migrations) with trigger keywords.

> CLAUDE.md content loads in every session, ensuring coding standards and testing conventions always apply, while Skills are invoked on demand when Claude detects trigger keywords—ideal for workflow-specific guidance like PR review, deployment, and migrations.

---

## Q196. You’re tasked with restructuring your team’s monolithic application into microservices. This impacts changes across dozens of files and requires decisions about service boundaries and module dependencies.

**Which approach should you choose?**

**A. [✔]** Switch to planning mode to explore the codebase, understand dependencies, and design the implementation approach before making changes.
**B.** Start in direct execution mode and switch to planning only after encountering unexpected complexity during implementation.
**C.** Start in direct execution mode and make incremental changes, letting implementation reveal natural service boundaries.
**D.** Use direct execution with detailed upfront instructions that specify each service structure.

> Planning mode is the right strategy for complex architectural restructuring like splitting a monolith: it allows safe exploration and informed decisions about boundaries before committing to potentially expensive changes across many files.

---

## Q197. Your team created a `/analyze-codebase` skill that performs deep code analysis—dependency scanning, test coverage counts, and code quality metrics. After running the command, team members report Claude becomes less responsive in the session and loses the context of the original task.

**How do you most effectively fix this while keeping full analysis capabilities?**

**A. [✔]** Add `context: fork` in the skill frontmatter to run the analysis in an isolated subagent context.
**B.** Add `model: haiku` in frontmatter to use a faster, cheaper model for analysis.
**C.** Split the skill into three smaller skills, each producing less output.
**D.** Add instructions to the skill to compress all results into a short summary before displaying them.

> `context: fork` runs the analysis in an isolated subagent context so the large output does not pollute the main session’s context window and Claude does not lose track of the original task. It preserves full analysis capability while keeping the main session responsive.

---

## Q198. Your team uses a `/commit` skill in `.claude/skills/commit/SKILL.md`. A developer wants to customize it for their personal workflow (different commit message format, extra checks) without affecting teammates.

**What do you recommend?**

**A.** Create a personal version under `~/.claude/skills/` with a different name, e.g., `/my-commit`.
**B.** Add conditional logic based on username in the project skill frontmatter.
**C. [✔]** Create a personal version at `~/.claude/skills/commit/SKILL.md` with the same name.
**D.** Set `override: true` in the personal skill frontmatter to prioritize it over the project version.

> Personal skills take precedence over project skills with the same name. A personal skill at `~/.claude/skills/commit/SKILL.md` will override the team’s project skill, allowing the developer to customize their workflow while maintaining the familiar `/commit` command name for their personal use. This approach is better than option A because it preserves the original command name, improving the developer’s workflow without affecting teammates.

---

## Q199. Your team has used Claude Code for months. Recently, three developers report Claude follows the guidance “always include comprehensive error handling,” but a fourth developer who just joined says Claude does not follow it. All four work in the same repo and have up-to-date code.

**What is the most likely cause and fix?**

**A. [✔]** The guidance lives in the original developers’ user-level `~/.claude/CLAUDE.md` files, not in the project `.claude/CLAUDE.md`. Move the instruction to the project-level file so all team members receive it.
**B.** The new developer’s `~/.claude/CLAUDE.md` contains conflicting instructions overriding project settings; they should delete the conflicting section.
**C.** Claude Code learns per-user preferences over time; the new developer must repeat the requirement until Claude “remembers” it.
**D.** Claude Code caches CLAUDE.md after first read; original developers use cached versions. Everyone should clear the Claude Code cache.

> If the guidance was added only to the original developers’ user-level configs and not to the project-level `.claude/CLAUDE.md`, new team members won’t receive it. Moving it to the project-level configuration ensures all current and future team members automatically get the guidance.

---

## Q200. You find that including 2–3 full endpoint implementation examples as context significantly improves consistency when generating new API endpoints. However, this context is useful only when creating new endpoints—not when debugging, reviewing code, or other work in the API directory.

**Which configuration approach is most effective?**

**A.** Add endpoint examples and pattern documentation to the project CLAUDE.md so they are always available.
**B.** Manually reference endpoint examples in every generation request by copying code into the prompt.
**C.** Configure path-specific rules in `.claude/rules/api/` that include endpoint examples and activate when working in the API directory.
**D. [✔]** Create a skill that references the endpoint examples and contains pattern-following instructions, invoked on demand via a slash command.

> A skill invoked on demand loads the example context only when generating new endpoints, not during unrelated tasks like debugging or review. This keeps the main context clean while preserving high-quality generation when needed.

---

## Q201. Your team created a `/migration` skill that generates database migration files. It takes the migration name via `$ARGUMENTS`. In production you observe three issues: (1) developers often run the skill without arguments, causing poorly named files, (2) the skill sometimes uses database schema details from unrelated prior conversations, and (3) a developer accidentally ran destructive test cleanup when the skill had broad tool access.

**Which configuration approach fixes all three problems?**

**A.** Use positional parameters `$1` and `$2` instead of `$ARGUMENTS` to enforce specific inputs, include explicit schema file references via `@` syntax for context control, and add a frontmatter description warning about destructive operations.
**B. [✔]** Add `argument-hint` in frontmatter to request required parameters, use `context: fork` to isolate execution, and restrict `allowed-tools` to file-write operations.
**C.** Split into `/migration-create` and `/migration-apply` skills, add validation instructions to request migration name if missing, and use different `allowed-tools` scopes for each.
**D.** Add validation instructions in the skill SKILL.md to ensure `$ARGUMENTS` is a valid name, add prompts to ignore prior conversation context, and list prohibited operations to avoid.

> This uses three separate configuration features to address each problem: `argument-hint` improves argument entry and reduces missing arguments, `context: fork` prevents context leakage from prior conversations, and `allowed-tools` constrains the skill to safe file-writing operations, preventing destructive actions.

---

## Q202. Your codebase contains areas with different coding conventions: React components use functional style with hooks, API handlers use async/await with specific error handling, and database models follow the repository pattern. Test files are distributed across the codebase next to the code under test (e.g., `Button.test.tsx` next to `Button.tsx`), and you want all tests to follow the same conventions regardless of location.

**What is the most supported way to ensure Claude automatically applies the correct conventions when generating code?**

**A.** Put all conventions in the root CLAUDE.md under headings for each area and rely on Claude to infer which section applies.
**B.** Create skills in `.claude/skills/` for each code type, embedding conventions in each SKILL.md.
**C.** Place a separate CLAUDE.md file in each subdirectory containing conventions for that area.
**D. [✔]** Create rule files under `.claude/rules/` with YAML frontmatter specifying glob patterns to conditionally apply conventions based on file paths.

> `.claude/rules/` files with YAML frontmatter and glob patterns (e.g., `**/*.test.tsx`, `src/api/**/*.ts`) enable deterministic, path-based convention application regardless of directory structure. This is the most supported approach for cross-cutting patterns like distributed test files.

---

## Q203. You want to create a custom slash command `/review` that runs your team’s standard code review checklist. It should be available to every developer when they clone or update the repository.

**Where should you create the command file?**

**A.** In `~/.claude/commands/` in each developer’s home directory.
**B. [✔]** In the project repository under `.claude/commands/`.
**C.** In `.claude/config.json` as an array of commands.
**D.** In the root project CLAUDE.md.

> Putting custom slash commands under `.claude/commands/` inside the project repository ensures they are version-controlled and automatically available to every developer who clones or updates the repo. This is the intended location for project-level custom commands in Claude Code.

---

## Q204. Your team’s CLAUDE.md grew beyond 500 lines mixing TypeScript conventions, testing guidance, API patterns, and deployment procedures. Developers find it hard to locate and update the right sections.

**What approach does Claude Code support to organize project-level instructions into focused topical modules?**

**A.** Define a `.claude/config.yaml` mapping file patterns to specific sections inside CLAUDE.md.
**B. [✔]** Create separate Markdown files in `.claude/rules/`, each covering one topic (e.g., `testing.md`, `api-conventions.md`).
**C.** Split instructions into README.md files in relevant subdirectories that Claude automatically loads as instructions.
**D.** Create multiple files named CLAUDE.md at different levels of the directory tree, each overriding parent instructions.

> Claude Code supports a `.claude/rules/` directory where you can create separate Markdown files for topical guidance (e.g., `testing.md`, `api-conventions.md`), allowing teams to organize large instruction sets into focused, maintainable modules.

---

## Q205. You create a custom skill `/explore-alternatives` that your team uses to brainstorm and evaluate implementation approaches before choosing one. Developers report that after running the skill, subsequent Claude responses are influenced by the alternatives discussion—sometimes referencing rejected approaches or retaining exploration context that interferes with actual implementation.

**How should you most effectively configure this skill?**

**A.** Use the `!` prefix in the skill to run exploration logic as a bash subprocess.
**B. [✔]** Add `context: fork` in the skill frontmatter.
**C.** Split into two skills—`/explore-start` and `/explore-end`—to mark boundaries when exploration context should be discarded.
**D.** Create the skill in `~/.claude/skills/` instead of `.claude/skills/`.

> `context: fork` runs the skill in an isolated subagent context so exploration discussions do not pollute the main conversation history. This prevents rejected approaches and brainstorming context from influencing subsequent implementation work.

---

## Q206. Your team wants to add a GitHub MCP server for searching PRs and checking CI status via Claude Code. Each of six developers has their own personal GitHub access token. You want consistent tooling across the team without committing credentials to version control.

**Which configuration approach is most effective?**

**A.** Have each developer add the server in user scope via `claude mcp add --scope user`.
**B.** Create an MCP server wrapper that reads tokens from a `.env` file and proxies GitHub API calls, then add the wrapper to the project `.mcp.json`.
**C. [✔]** Add the server to the project `.mcp.json` using environment variable substitution (`${GITHUB_TOKEN}`) for auth and document the required environment variable in the project README.
**D.** Configure the server in project scope with a placeholder token, then tell developers to override it in their local config.

> A project `.mcp.json` with environment variable substitution is idiomatic: it provides a single version-controlled source of truth for MCP configuration while letting each developer supply credentials via environment variables. Documenting the variable makes onboarding easy without committing secrets.

---

## Q207. You’re adding error-handling wrappers around external API calls across a 120-file codebase. The work has three phases: (1) discover all call sites and patterns, (2) collaboratively design the error-handling approach, and (3) implement wrappers consistently. In Phase 1, Claude generates large output listing hundreds of call sites with context, quickly filling the context window before discovery finishes.

**Which approach is most effective to complete the task while maintaining implementation consistency?**

**A. [✔]** Use an Explore subagent for Phase 1 to isolate verbose discovery output and return a summary, then continue Phases 2–3 in the main conversation.
**B.** Do all phases in the main conversation, periodically using `/compact` to reduce context usage while moving through files.
**C.** Switch to headless mode with `--continue`, passing explicit context summaries between batch calls to maintain continuity.
**D.** Define the error-handling pattern in CLAUDE.md, then process files in batches across multiple sessions relying on the shared memory file for consistency.

> An Explore subagent isolates the verbose discovery output in a separate context and returns only a concise summary to the main conversation. This preserves the main context window for the collaborative design and consistent implementation phases where retained context is most valuable.

---

### Scenario: Customer Support Agent

## Q208. While testing, you notice the agent often calls `get_customer` when users ask about order status, even though `lookup_order` would be more appropriate. What should you check first to address this problem?

**What should you check first?**

**A.** Implement a preprocessing classifier to detect order-related requests and route them directly to `lookup_order`.
**B.** Reduce the number of tools available to the agent to simplify choice.
**C.** Add few-shot examples to the system prompt covering all possible order request patterns to improve tool selection.
**D. [✔]** Check the tool descriptions to ensure they clearly differentiate each tool’s purpose.

> Tool descriptions are the primary input the model uses to decide which tool to call. When an agent consistently picks the wrong tool, the first diagnostic step is to verify that tool descriptions clearly separate each tool’s purpose and usage boundaries.

---

## Q209. Your agent handles single-issue requests with 94% accuracy (e.g., “I need a refund for order #1234”). But when customers include multiple issues in one message (e.g., “I need a refund for order #1234 and also want to update the shipping address for order #5678”), tool selection accuracy drops to 58%. The agent usually solves only one issue or mixes parameters across requests. What approach most effectively improves reliability for multi-issue requests?

**What approach is most effective?**

**A.** Implement a preprocessing layer that uses a separate model call to decompose multi-issue messages into separate requests, handle each independently, and merge results.
**B.** Combine related tools into fewer universal tools.
**C. [✔]** Add few-shot examples to the prompt demonstrating correct reasoning and tool sequencing for multi-issue requests.
**D.** Implement response validation that detects incomplete answers and automatically reprompts the agent to resolve missed issues.

> Few-shot examples that demonstrate correct reasoning and tool sequencing for multi-issue requests are most effective because the agent already performs well on single issues—what it needs is guidance on the pattern for decomposing and routing multiple issues and keeping parameters separated.

---

## Q210. Production logs show that for simple requests like “refund for order #1234,” your agent resolves the issue in 3–4 tool calls with 91% success. But for complex requests like “I was billed twice, my discount didn’t apply, and I want to cancel,” the agent averages 12+ tool calls with only 54% success—often investigating issues sequentially and fetching redundant customer data for each. What change most effectively improves handling of complex requests?

**What change is most effective?**

**A.** Add explicit verification checkpoints between stages, requiring the agent to record progress after resolving each issue before moving to the next.
**B.** Reduce the number of tools by combining `get_customer`, `lookup_order`, and billing-related tools into a single `investigate_issue` tool.
**C. [✔]** Decompose the request into separate issues, then investigate each in parallel using shared customer context before synthesizing a final resolution.
**D.** Add few-shot examples to the system prompt demonstrating ideal tool-call sequences for various multi-faceted billing scenarios.

> Decomposing into separate issues and investigating in parallel with shared customer context fixes both key problems: it eliminates redundant data retrieval by reusing shared context across issues and reduces total tool-call loops by parallelizing investigation before synthesizing a single resolution.

---

## Q211. Your agent achieves 55% first-contact resolution, well below the 80% target. Logs show it escalates simple cases (standard replacements for damaged goods with photo proof) while trying to handle complex situations requiring policy exceptions autonomously. What is the most effective way to improve escalation calibration?

**What is the most effective way to improve escalation calibration?**

**A.** Require the agent to self-rate confidence on a 1–10 scale before each response and automatically route to humans when confidence drops below a threshold.
**B.** Deploy a separate classifier model trained on historical tickets to predict which requests need escalation before the main agent starts processing.
**C. [✔]** Add explicit escalation criteria to the system prompt with few-shot examples showing when to escalate versus resolve autonomously.
**D.** Implement sentiment analysis to determine customer frustration level and automatically escalate past a negative sentiment threshold.

> Explicit escalation criteria with few-shot examples directly address the root cause—unclear decision boundaries between simple and complex cases. It’s the most proportional, effective first intervention that teaches the agent when to escalate and when to resolve autonomously without extra infrastructure.

---

## Q212. After calling `get_customer` and `lookup_order`, the agent has all available system data but still faces uncertainty. Which situation is the most justified trigger for calling `escalate_to_human`?

**Which situation is most justified for escalation?**

**A.** A customer wants to cancel an order shipped yesterday and arriving tomorrow. The agent should escalate because the customer might change their mind after receiving the package.
**B.** A customer claims they didn’t receive an order, but tracking shows it was delivered and signed for at their address three days ago. The agent should escalate because presenting contradictory evidence could harm the customer relationship.
**C. [✔]** A customer requests competitor price matching. Your policies allow price adjustments for price drops on your own site within 14 days, but say nothing about competitor prices. The agent should escalate for policy interpretation.
**D.** A customer message contains both a billing question and a product return. The agent should escalate so a human can coordinate both issues in one interaction.

> This is a genuine policy gap: company rules cover price drops on your own site but do not address competitor price matching. The agent must not invent policy and should escalate for human judgment on how to interpret or extend existing rules.

---

## Q213. Production logs show that in 12% of cases your agent skips `get_customer` and calls `lookup_order` directly using only the customer-provided name, sometimes leading to misidentified accounts and incorrect refunds. What change most effectively fixes this reliability problem?

**What change is most effective?**

**A.** Add few-shot examples showing that the agent always calls `get_customer` first, even when customers voluntarily provide order details.
**B.** Implement a routing classifier that analyzes each request and enables only a subset of tools appropriate for that request type.
**C. [✔]** Add a programmatic precondition that blocks `lookup_order` and `process_refund` until `get_customer` returns a verified customer identifier.
**D.** Strengthen the system prompt stating that customer verification via `get_customer` is mandatory before any order operations.

> A programmatic precondition provides a deterministic guarantee that required sequencing is followed. It’s the most effective approach because it eliminates the possibility of skipping verification, regardless of LLM behavior.

---

## Q214. Production metrics show that when resolving complex billing disputes or multi-order returns, customer satisfaction scores are 15% lower than for simple cases—even when the resolution is technically correct. Root-cause analysis shows the agent provides accurate solutions but inconsistently explains rationale: sometimes omitting relevant policy details, sometimes missing timeline info or next steps. The specific context gaps vary case by case. You want to improve solution quality without adding human oversight. What approach is most effective?

**What approach is most effective?**

**A. [✔]** Add a self-critique stage where the agent evaluates a draft response for completeness—ensuring it resolves the customer’s issue, includes relevant context, and anticipates follow-up questions.
**B.** Add a confirmation stage where the agent asks “Does this fully resolve your issue?” before closing, allowing customers to request additional information if needed.
**C.** Upgrade the model from Haiku to Sonnet for complex cases, routing based on a defined complexity metric.
**D.** Implement few-shot examples in the system prompt showing complete explanations for five common complex case types, demonstrating how to include policy context, timelines, and next steps.

> A self-critique stage (the evaluator-optimizer pattern) directly addresses inconsistent explanation completeness by forcing the agent to assess its own draft against concrete criteria—such as policy context, timelines, and next steps—before presenting it. This catches case-specific gaps without human oversight.

---

## Q215. Production metrics show your agent averages 4+ API loops per resolution. Analysis reveals Claude often requests `get_customer` and `lookup_order` in separate sequential turns even when both are needed initially. What is the most effective way to reduce the number of loops?

**What is the most effective way to reduce loops?**

**A.** Implement speculative execution that automatically calls likely-needed tools in parallel with any requested tool and returns all results regardless of what was requested.
**B.** Increase `max_tokens` to give Claude more room to plan and naturally combine tool requests.
**C.** Create composite tools like `get_customer_with_orders` that bundle common lookup combinations into single calls.
**D. [✔]** Instruct Claude in the prompt to bundle tool requests into one turn and return all results together before the next API call.

> Prompting Claude to bundle related tool requests into a single turn leverages its native ability to request multiple tools at once. It directly fixes the sequential-call pattern with minimal architectural change.

---

## Q216. Production logs show a pattern: customers reference specific amounts (e.g., “the 15% discount I mentioned”), but the agent responds with incorrect values. Investigation shows these details were mentioned 20+ turns ago and condensed into vague summaries like “promotional pricing was discussed.” What fix is most effective?

**What fix is most effective?**

**A.** Increase the summarization threshold from 70% to 85% so conversations have more room before summarization triggers.
**B.** Store full conversation history in external storage and implement retrieval when the agent detects references like “as I mentioned.”
**C. [✔]** Extract transactional facts (amounts, dates, order numbers) into a persistent “case facts” block included in every prompt outside the summarized history.
**D.** Revise the summarization prompt to explicitly preserve all numbers, percentages, dates, and customer-stated expectations verbatim.

> Summarization inherently loses precise details. Extracting transactional facts into a structured “case facts” block outside the summarized history preserves critical information so it’s reliably available in every prompt regardless of how many turns have been summarized.

---

## Q217. Your `get_customer` tool returns all matches when searching by name. Currently, when there are multiple results, Claude picks the customer with the most recent order, but production data shows this selects the wrong account 15% of the time for ambiguous matches. How should you address this?

**How should you address this?**

**A.** Implement a confidence scoring system that acts autonomously above 85% confidence and requests clarification below the threshold.
**B. [✔]** Instruct Claude to request an additional identifier (email, phone, or order number) when `get_customer` returns multiple matches before taking any customer-specific action.
**C.** Modify `get_customer` to return only a single most-likely match based on a ranking algorithm, eliminating ambiguity.
**D.** Add few-shot examples to the prompt demonstrating correct reasoning and tool sequencing for ambiguous matches.

> Asking the user for an additional identifier is the most reliable way to resolve ambiguity because the user has definitive knowledge of their identity. One extra conversational turn is a small price to pay to eliminate a 15% error rate caused by choosing the wrong account.

---

## Q218. Production logs show a consistent pattern: when customers include the word “account” in their message (e.g., “I want to check my account for an order I made yesterday”), the agent calls `get_customer` first 78% of the time. When customers phrase similar requests without “account” (e.g., “I want to check an order I made yesterday”), it calls `lookup_order` first 93% of the time. Tool descriptions are clear and unambiguous. What is the most likely root cause of this discrepancy?

**What is the most likely root cause?**

**A. [✔]** The system prompt contains keyword-sensitive instructions that steer behavior based on terms like “account,” creating unintended tool-selection patterns.
**B.** The model’s base training creates associations between “account” terminology and customer-related operations that override tool descriptions.
**C.** The model needs more training data on multi-concept messages and should be fine-tuned on examples containing both account and order terminology.
**D.** Tool descriptions need additional negative examples specifying when NOT to use each tool to prevent this keyword-induced confusion.

> The systematic keyword-driven pattern (78% vs 93%) strongly indicates explicit routing logic in the system prompt reacting to the word “account” and steering the agent toward customer-related tools. Since tool descriptions are already clear, the discrepancy points to prompt-level instructions creating unintended behavioral steering.

---

## Q219. Production logs show the agent often calls `get_customer` when users ask about orders (e.g., “check my order #12345”) instead of calling `lookup_order`. Both tools have minimal descriptions (“Gets customer information” / “Gets order details”) and accept similar-looking identifier formats. What is the most effective first step to improve tool selection reliability?

**What is the most effective first step?**

**A.** Implement a routing layer that analyzes user input before each turn and preselects the correct tool based on detected keywords and ID patterns.
**B.** Combine both tools into a single `lookup_entity` that accepts any identifier and internally decides which backend to query.
**C.** Add few-shot examples to the system prompt demonstrating correct tool selection patterns, with 5–8 examples routing order-related queries to `lookup_order`.
**D. [✔]** Expand each tool’s description to include input formats, example queries, edge cases, and boundaries explaining when to use it versus similar tools.

> Expanding tool descriptions with input formats, example queries, edge cases, and clear boundaries directly fixes the root cause—minimal descriptions that don’t give the LLM enough information to distinguish similar tools. It’s a low-effort, high-impact first step that improves the primary mechanism the LLM uses for tool selection.

---

## Q220. You are implementing the agent loop for your support agent. After each Claude API call, you must decide whether to continue the loop (run requested tools and call Claude again) or stop (present the final answer to the customer). What determines this decision?

**What determines this decision?**

**A. [✔]** Check the `stop_reason` field in Claude’s response—continue if it is `tool_use` and stop if it is `end_turn`.
**B.** Parse Claude’s text for phrases like “I’m done” or “Can I help with anything else?”—natural language signals indicate task completion.
**C.** Set a maximum iteration count (e.g., 10 calls) and stop when reached, regardless of whether Claude indicates more work is needed.
**D.** Check whether the response contains assistant text content—if Claude generated explanatory text, the loop should terminate.

> `stop_reason` is Claude’s explicit structured signal for loop control: `tool_use` indicates Claude wants to run a tool and receive results back, while `end_turn` indicates Claude has completed its response and the loop should end.

---

## Q221. Production logs show the agent misinterprets outputs from your MCP tools: Unix timestamps from `get_customer`, ISO 8601 dates from `lookup_order`, and numeric status codes (1=pending, 2=shipped). Some tools are third-party MCP servers you cannot modify. Which approach to data format normalization is most maintainable?

**Which approach is most maintainable?**

**A. [✔]** Use a PostToolUse hook to intercept tool outputs and apply formatting transformations before the agent processes them.
**B.** Modify tools you control to return human-readable formats and create wrappers for third-party tools.
**C.** Create a `normalize_data` tool that the agent calls after every data retrieval to transform values.
**D.** Add detailed format documentation to the system prompt explaining each tool’s data conventions.

> A PostToolUse hook provides a centralized, deterministic point to intercept and normalize all tool outputs—including third-party MCP server data—before the agent processes them. It’s more maintainable because transformations live in code and apply uniformly, rather than relying on LLM interpretation.

---

## Q222. Production logs show the agent sometimes chooses `get_customer` when `lookup_order` would be more appropriate, especially for ambiguous queries like “I need help with my recent purchase.” You decide to add few-shot examples to the system prompt to improve tool selection. Which approach most effectively addresses the problem?

**Which approach is most effective?**

**A.** Add explicit “use when” and “don’t use when” guidance in each tool description covering ambiguous cases.
**B.** Add examples grouped by tool—all `get_customer` scenarios together, then all `lookup_order` scenarios.
**C. [✔]** Add 4–6 examples targeted at ambiguous scenarios, each with rationale for why one tool was chosen over plausible alternatives.
**D.** Add 10–15 examples of clear, unambiguous requests demonstrating correct tool choice for typical scenarios for each tool.

> Targeting few-shot examples at the specific ambiguous scenarios where errors occur, with explicit rationale for why one tool is preferable to alternatives, teaches the model the comparative decision process needed for edge cases. This is more effective than generic examples or declarative rules.

---
