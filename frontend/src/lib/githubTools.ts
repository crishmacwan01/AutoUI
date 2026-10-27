import { DynamicStructuredTool } from "@langchain/core/tools";
import { Octokit } from "octokit";
import { z } from "zod";

function getOctokit() {
  const token = process.env.GITHUB_PAT;
  if (!token) throw new Error("GITHUB_PAT is not set in environment variables");
  return new Octokit({ auth: token });
}

export const listRepoDirectoryTool = new DynamicStructuredTool({
  name: "list_repo_directory",
  description: "Lists the files and folders in a specific directory of a GitHub repository. Useful to understand the structure of the project.",
  schema: z.object({
    owner: z.string().describe("The owner of the repository (username or org)"),
    repo: z.string().describe("The name of the repository"),
    path: z.string().describe("The directory path to list (e.g., 'src/components' or '' for root)"),
  }),
  func: async ({ owner, repo, path }) => {
    try {
      const octokit = getOctokit();
      const response = await octokit.rest.repos.getContent({
        owner,
        repo,
        path,
      });
      if (Array.isArray(response.data)) {
        return JSON.stringify(response.data.map((item) => ({ name: item.name, type: item.type, path: item.path })));
      }
      return "Path is a file, not a directory.";
    } catch (e: any) {
      return `Error listing directory: ${e.message}`;
    }
  },
});

export const readGithubFileTool = new DynamicStructuredTool({
  name: "read_github_file",
  description: "Reads the content of a specific file in a GitHub repository.",
  schema: z.object({
    owner: z.string().describe("The owner of the repository"),
    repo: z.string().describe("The name of the repository"),
    path: z.string().describe("The exact file path to read (e.g., 'src/app/layout.tsx')"),
  }),
  func: async ({ owner, repo, path }) => {
    try {
      const octokit = getOctokit();
      const response = await octokit.rest.repos.getContent({
        owner,
        repo,
        path,
      });
      if (!Array.isArray(response.data) && response.data.type === 'file' && 'content' in response.data) {
        const content = Buffer.from(response.data.content, 'base64').toString('utf-8');
        return content;
      }
      return "Path is a directory, not a file.";
    } catch (e: any) {
      return `Error reading file: ${e.message}`;
    }
  },
});

export const createPullRequestTool = new DynamicStructuredTool({
  name: "create_pull_request",
  description: "Creates a new branch, commits a new file (or updates an existing one), and opens a Pull Request on GitHub. Use this ONLY after you have decided what code to write.",
  schema: z.object({
    owner: z.string().describe("The owner of the repository"),
    repo: z.string().describe("The name of the repository"),
    filePath: z.string().describe("The exact file path to create/update (e.g., 'src/components/MyNewComponent.tsx')"),
    fileContent: z.string().describe("The full raw string content of the file to commit"),
    commitMessage: z.string().describe("A short, descriptive commit message"),
    prTitle: z.string().describe("The title of the Pull Request"),
    prBody: z.string().describe("The description body of the Pull Request"),
  }),
  func: async ({ owner, repo, filePath, fileContent, commitMessage, prTitle, prBody }) => {
    try {
      const octokit = getOctokit();
      
      const repoInfo = await octokit.rest.repos.get({ owner, repo });
      const defaultBranch = repoInfo.data.default_branch;

      const refInfo = await octokit.rest.git.getRef({
        owner,
        repo,
        ref: `heads/${defaultBranch}`,
      });
      const baseSha = refInfo.data.object.sha;

      const newBranchName = `ai-agent-update-${Date.now()}`;
      await octokit.rest.git.createRef({
        owner,
        repo,
        ref: `refs/heads/${newBranchName}`,
        sha: baseSha,
      });

      const blobInfo = await octokit.rest.git.createBlob({
        owner,
        repo,
        content: fileContent,
        encoding: "utf-8",
      });

      const commitInfo = await octokit.rest.git.getCommit({
        owner,
        repo,
        commit_sha: baseSha,
      });
      const baseTreeSha = commitInfo.data.tree.sha;

      const treeInfo = await octokit.rest.git.createTree({
        owner,
        repo,
        base_tree: baseTreeSha,
        tree: [
          {
            path: filePath,
            mode: "100644",
            type: "blob",
            sha: blobInfo.data.sha,
          },
        ],
      });

      const newCommit = await octokit.rest.git.createCommit({
        owner,
        repo,
        message: commitMessage,
        tree: treeInfo.data.sha,
        parents: [baseSha],
      });

      await octokit.rest.git.updateRef({
        owner,
        repo,
        ref: `heads/${newBranchName}`,
        sha: newCommit.data.sha,
      });

      const prInfo = await octokit.rest.pulls.create({
        owner,
        repo,
        title: prTitle,
        body: prBody,
        head: newBranchName,
        base: defaultBranch,
      });

      return `Successfully created Pull Request! PR URL: ${prInfo.data.html_url}`;
    } catch (e: any) {
      return `Error creating pull request: ${e.message}`;
    }
  },
});
