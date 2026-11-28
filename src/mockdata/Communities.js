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
                username: "Someone",
                body: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum. Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
                time: Date.now()-10*60*1000,
                comments: seedComments([
                    {
                        username: "User 1",
                        text: "I agree!",
                        comments: [
                            {
                                username: "User 2",
                                text: "I don't",
                                comments: []
                            },
                            {
                                username: "Someone",
                                text: "Thanks!",
                                comments: []
                            }
                        ]
                    },
                    {
                        username: "User 3",
                        text: "laboris nisi ut aliquip ex ea",
                        comments: []
                    },
                    {
                        username: "User 4",
                        text: "laboris nisi ut aliquip ex ea",
                        comments: [
                            {
                                username: "User 5",
                                text: "Lorem ipsum dolor sit amet",
                                comments: [
                                    {
                                        username: "User 6",
                                        text: "consectetur adipiscing",
                                        comments: [
                                            {
                                                username: "User 5",
                                                text: "Lorem ipsum dolor sit amet",
                                                comments: [
                                                    {
                                                        username: "User 6",
                                                        text: "consectetur adipiscing",
                                                        comments: [
                                                            {
                                                                username: "User 8",
                                                                text: "This is a longer reply. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident",
                                                                comments: []
                                                            }
                                                        ]
                                                    }
                                                ]
                                            }
                                        ]
                                    },
                                    {
                                        username: "User 7",
                                        text: "consectetur adipiscing",
                                        comments: []
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        username: "User 8",
                        text: "This is a longer reply. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident",
                        comments: []
                    },
                ])
            },
            {
                id: 2,
                name: "What happened to that unreleased track?",
                username: "Else",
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