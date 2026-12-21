
# TokenPilot — Project Retrospective

## 1. What went well during development?

One of the best parts of developing TokenPilot was getting practical experience building a full-stack application. I worked with React, TypeScript, Node.js, Express, Supabase, and Google Gemini. Connecting these technologies helped me understand how different parts of a web application communicate with each other.

I successfully created the frontend pages, connected backend APIs, and implemented workload cost calculations. Developing the cost analyzer was particularly useful because it required understanding token usage, input and output pricing, and monthly spending calculations.

Integrating Google Gemini for natural-language workload intake was another positive learning experience. It helped me understand how AI can simplify user input while keeping the actual cost calculations deterministic.

I also used Git and GitHub to manage development changes. Writing documentation and setting up GitHub Actions gave me experience with project organization and automated checks.

Overall, I am happy that I was able to develop a working application and improve my understanding of full-stack development.

## 2. What were the biggest challenges?

The biggest challenge was integrating the frontend and backend. I needed to understand how API requests, responses, server configuration, and error handling work together.

Configuring Supabase was another challenge. I had to manage environment variables and understand how application data should be stored and retrieved securely.

Developing the cost optimization engine also required careful thinking. Different optimization strategies should not count the same savings twice. I worked on separating model optimization, caching, batch processing, and committed-capacity savings.

Another challenge was improving the user interface. I wanted TokenPilot to look like a professional SaaS product rather than a basic development project. This required several design and styling adjustments.

Testing also took time because some test expectations needed updating when the optimization logic became more advanced.

These challenges taught me that debugging and testing are important parts of software development, not just activities performed at the end.

## 3. What would I do differently next time?

If I started this project again, I would create a more detailed development plan before writing code. I would divide the work into smaller milestones and decide which features were essential for the first working version.

I would define the database schema and API contracts earlier. This would make frontend and backend integration easier and reduce changes during development.

I would also write unit tests while implementing each important function instead of waiting until the end. This would help identify calculation errors earlier.

Another improvement would be to verify model pricing information directly from official provider documentation before adding it to the application. Pricing accuracy is especially important in a cost estimation product.

I would also allocate separate time for deployment, documentation, accessibility, and performance testing. These activities are easy to underestimate when most development time is spent building features.

## 4. What did I learn from this project?

This project improved my practical understanding of full-stack web development. I learned how React and TypeScript can be used to create interactive interfaces and how Node.js and Express can provide backend functionality.

I gained experience connecting a frontend application with backend APIs and using Supabase for persistent data storage.

The Gemini integration helped me understand how natural-language input can be converted into structured information. I also learned why AI-generated information should be validated before being used by an application.

Another important learning was the difference between AI-assisted input and deterministic business logic. Token cost calculations should follow predictable formulas rather than depend on an AI-generated estimate.

I also learned about Git workflows, automated testing, environment variables, API security, and technical documentation.

The project improved my debugging skills and taught me to read error messages carefully instead of making random code changes.

Most importantly, I understood that a complete software project requires planning, development, testing, security, usability, and deployment.

## 5. What would I improve with more time?

With additional time, I would focus on improving the accuracy and reliability of TokenPilot. I would regularly verify model pricing against official provider sources and maintain clear records of when pricing information was last checked.

I would expand automated testing, especially for backend APIs, invalid inputs, and AI response validation. More test cases would help ensure that the application handles unexpected inputs safely.

I would also complete production deployment and configure the application so that users can access it through a public URL. Performance improvements, code splitting, accessibility checks, and Lighthouse audits would be important next steps.

Another improvement would be to complete shareable public reports with suitable privacy protections and dynamic social preview images.

Finally, I would conduct usability testing with real users and collect feedback about the workload input process, cost breakdown, and recommendations. This would help identify confusing areas and prioritize future improvements.

The project has provided a strong learning foundation, and these improvements would help make TokenPilot more reliable and useful.
