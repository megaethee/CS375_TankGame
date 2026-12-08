# how to run this project

we have two servers in this repo: `BackEnd` and `FrontEnd`
BackEnd
* uses port 3000
* is an express/socket.io server. 
* games are made on this server currently.

FrontEnd
* uses port 5173
* is a vite server.
* has the frontend components for our pixijs game.

We actually are building the FrontEnd into the BackEnd. We're doing this by cd'ing into FrontEnd/TankGame/, doing `npm run build` which creates a folder in BackEnd/app/public/build containing a bunch of vite artifacts.

Then, in the BackEnd, when we want to reference FrontEnd folders (like in server.js's /game/:gameCode route) we do
`public/build/gameindex.html`.

The BackEnd should only be referencing FrontEnd/TankGame top level html files (usually, to serve them).
Although the contents each .js file in FrontEnd/TankGame may be relevant at times, the BackEnd code should never directly call them. Only the FrontEnd should.

# about making changes and making new branches

When making a new branch, make sure you are
* `git checkout main`, or you are checked out to the main branch. You have to be on the main branch at first.
* make sure you have the latest version of main. After checking out to the main branch, ensure `git pull` shows "Already up to date."
    * doing `git pull` may result in merge conflicts if you have unpushed local edits to these files. You'll have to resolve each conflicting file and do a `git add` once all conflicts in it are resolved.
* only then is it safe for you to make your new branch with `git checkout -b myNewBranch`. 

If you don't do this, your commit history on whatever branch you're working on is likely to get really big and difficult to work with, and it may start to conflict with changes pushed to main.
It's not hard to recreate the changes from a branch on a totally new branch, but it's time consuming.

# instead of git merge, use `git rebase <branch_name>`

I generally try to never do merges. The only branch that should be merged is your main branch, when there are new changes to it. Merges can get messed up fast.

`git rebase <branch_name>` is an alternative that essentially walks you through a merge, but it also cleans up the commit history at the very end. this will prevent your merges from adding changes from a new branch onto yours, and having these other changes be read as your changes to your branch.

`git rebase <branch_name>` will try to merge commits from `<branch_name>` onto the branch you are running the `git rebase` command from. It has to step through any commits that it doesn't see on your branch. If a conflict arises, it forces you to resolve the conflict before continuing the rebase.