import { NextResponse } from 'next/server';
import { Octokit } from 'octokit';

export async function GET() {
  try {
    const token = process.env.GITHUB_PAT;
    if (!token) {
      return NextResponse.json(
        { message: 'GITHUB_PAT is not configured in .env.local' },
        { status: 403 }
      );
    }

    const octokit = new Octokit({ auth: token });

    // Fetch authenticated user details
    const userRes = await octokit.rest.users.getAuthenticated();
    const user = {
      login: userRes.data.login,
      name: userRes.data.name || userRes.data.login,
      avatar_url: userRes.data.avatar_url,
    };

    // Fetch user's recent repositories (sorted by last updated)
    const reposRes = await octokit.rest.repos.listForAuthenticatedUser({
      sort: 'updated',
      per_page: 30,
      affiliation: 'owner,collaborator',
    });

    const repos = reposRes.data.map((r) => ({
      id: r.id,
      name: r.name,
      full_name: r.full_name,
      owner: r.owner.login,
      default_branch: r.default_branch,
      private: r.private,
      description: r.description || '',
      updated_at: r.updated_at,
    }));

    return NextResponse.json({ user, repos }, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching github repos:', error);
    return NextResponse.json(
      { message: 'Failed to fetch GitHub repositories', error: error.message },
      { status: 500 }
    );
  }
}
