import { genres } from "./Genres"

const defaultUser = {
    username: "rayanyyc",
    displayname: "Rayan",
    location: {
        x: 0,
        y: 0,
        shareLevel: "country",
        shareText: "Canada"
    },
    bio: "I'm a niche-music listener and beginner hobby DJ who mainly plays small house parties.",
    topArists: [
        "Slowdive",
        "Ride"
    ],
    genres: [
        genres[0]
    ],
    collections: {
        savedDiscussions: [],
        savedReviews: [],
        createdReviews: [],
        savedMusic: [],
        likedSongs: [],
        savedGenres: [],
        savedSubgenres: [],
        savedNiches: [],
        followedUsers: [],
        followedArtists: [],
        createdPosts: [],
        createdEvents: [],
        itemsById: {}
    }
}

const usersData = [
    {
        username: "sebastian-rap",
        displayname: "Sebastian",
        location: {
            x: 0,
            y: 0,
            shareLevel: "country",
            shareText: "Canada"
        },
        bio: "I make rap music.",
        topArists: [],
        genres: [
            "Rap",
            "Latin Rap"
        ]
    },
    {
        username: "tinu",
        displayname: "Tinu",
        location: {
            x: 0,
            y: 0,
            shareLevel: "country",
            shareText: "Canada"
        },
        bio: "I love conversation, music, and dancing, and would like to get more connected with people who listen to the same artists and music genres I do.",
        topArists: [
            "Slowdive",
            "Ride"
        ],
        genres: [
            "Shoegaze"
        ]
    },
    {
        username: "jason",
        displayname: "Jason",
        location: {
            x: 0,
            y: 0,
            shareLevel: "country",
            shareText: "Canada"
        },
        bio: "I DJ for local restaurants and bars.",
        topArists: [
            "Slowdive",
            "Ride"
        ],
        genres: [
            "Shoegaze"
        ]
    },
    {
        username: "charli",
        displayname: "Charli",
        location: {
            x: 0,
            y: 0,
            shareLevel: "country",
            shareText: "Canada"
        },
        bio: "I like meaningful, story-driven tracks with catchy hooks.",
        topArists: [
            "Slowdive",
            "Ride"
        ],
        genres: [
            "Shoegaze"
        ]
    },
    {
        username: "rayanyyc",
        displayname: "Rayan",
        location: {
            x: 0,
            y: 0,
            shareLevel: "country",
            shareText: "Canada"
        },
        bio: "I'm a niche-music listener and beginner hobby DJ who mainly plays small house parties.",
        topArists: [
            "Slowdive",
            "Ride"
        ],
        genres: [
            "Shoegaze"
        ]
    }
]

export { defaultUser, usersData };