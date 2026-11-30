import { genres } from "./Genres";

function seedComments(comments, prefix = "sample") {
  return comments.map((comment, index) => ({
    ...comment,
    id: `${prefix}-${index + 1}`,
    createdAt: null,
    comments: seedComments(comment.comments || [], `${prefix}-${index + 1}`),
  }));
}

const communitiesData = [
    {
        id: "calgary-rap",
        name: "Calgary Rap",
        description: "The community for local rappers in Calgary",
        tags: ["Rap"],
        posts: [
            {
                id: 1,
                name: "My thoughts about this song",
                username: "jason",
                body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
                time: Date.now()-10*60*1000,
                comments: seedComments([
                    {
                        username: "rayanyyc",
                        text: "I agree!",
                        time: Date.now()-9*60*1000,
                        comments: [
                            {
                                username: "sebastian-rap",
                                text: "I don't",
                                time: Date.now()-8*60*1000,
                                comments: []
                            },
                            {
                                username: "jason",
                                text: "Thanks!",
                                time: Date.now()-8*60*1000,
                                comments: []
                            }
                        ]
                    },
                    {
                        username: "charli",
                        text: "laboris nisi ut aliquip ex ea",
                        time: Date.now()-9*60*1000,
                        comments: []
                    },
                    {
                        username: "tinu",
                        text: "laboris nisi ut aliquip ex ea",
                        time: Date.now()-9*60*1000,
                        comments: [
                            {
                                username: "charli",
                                text: "Lorem ipsum dolor sit amet",
                                time: Date.now()-8*60*1000,
                                comments: [
                                    {
                                        username: "tinu",
                                        text: "consectetur adipiscing",
                                        time: Date.now()-7*60*1000,
                                        comments: [
                                            {
                                                username: "charli",
                                                text: "Lorem ipsum dolor sit amet",
                                                time: Date.now()-6*60*1000,
                                                comments: [
                                                    {
                                                        username: "tinu",
                                                        text: "consectetur adipiscing",
                                                        time: Date.now()-5*60*1000,
                                                        comments: [
                                                            {
                                                                username: "charli",
                                                                text: "This is a longer reply. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident",
                                                                time: Date.now()-6*60*1000,
                                                                comments: []
                                                            }
                                                        ]
                                                    }
                                                ]
                                            }
                                        ]
                                    },
                                    {
                                        username: "jason",
                                        text: "consectetur adipiscing",
                                        time: Date.now()-7*60*1000,
                                        comments: []
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        username: "sebastian-rap",
                        text: "This is a longer reply. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident",
                        time: Date.now()-9*60*1000,
                        comments: []
                    },
                ])
            },
            {
                id: 2,
                name: "What happened to that unreleased track?",
                username: "sebastian-rap",
                body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
                time: Date.now()-30*60*1000,
                comments: []
            }
        ]
    },
    {
        id: "bobs-country-bunker",
        name: "Bob's Country Bunker",
        description: "We got both kinds, we got country and western!",
        tags: ["Country", "Western"],
        posts: []
    }
]
for (let i=0; i<10; i++) {
    const community = {
        id: `sample-${i}`,
        name: `Sample (${genres[i]})`,
        description: "Sample community",
        tags: [genres[i]],
        posts: []
    }
    for (let j=0; j<300; j++) {
        community.posts.push({
            id: j,
            name: `Post ${j}`,
            username: "user",
            body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
            time: Date.now()-j*300*1000,
            comments: []
        })
    }
    communitiesData.push(community);
}

export { communitiesData };