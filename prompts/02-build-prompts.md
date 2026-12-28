# Build prompts (task by task)

> Claude wrote these prompts from the spec before the code, and then followed them.
> The first version was in Persian (see the first commit). After the build, the user asked for simple English, so the wording changed but the tasks did not.
> The user's own messages are in `01-user-prompts.md`.

## Rules for every task

```text
Read the files in specs/ first. They are the source of truth.
If the code and the spec do not match, fix the spec first.
Only build what this task needs. Do not add extra features.
Use strict TypeScript and never use "any".
Keep the logic in lib/, not inside the components.
The site is in Persian, so everything goes from right to left and all numbers are Persian.
Every button and input needs a label and a focus style that people can see.
```

## T1: Set up the project

```text
Create a Next.js project with the App Router, TypeScript and Tailwind v4.
Set the page language to Persian and the direction to right-to-left.
Load the Vazirmatn and Lalezar fonts from the project, not from another website.
Add the colors from section 2 of specs/02 to the theme.
Don't use other colors in the components. The only exception is the background of product images.
```

## T2: Sample data and logic

```text
Build the data model from section 3 of specs/03.
Add 8 categories, 12 areas of Tehran, 8 sellers and at least 32 sample ads.
The ads should sound natural and have realistic prices. No lorem ipsum and no repeated text.

Then write these functions:
- show prices in toman, and times like "2 hours ago"
- clean up Persian text for search (section 7)
- read the filters from the URL and write them back (section 5)
- filter and sort the ads
- check the "post an ad" form (section 6)

Write unit tests for them.
```

## T3: Save data in the browser

```text
There is no backend, so save the user's data in localStorage.
We need to save four things: saved ads, my ads, chats and the draft ad.
Use useSyncExternalStore and start with empty data on the server.
If saving fails, tell the component, so we can show the right message to the user.
```

## T4: Layout and shared components

```text
Build the parts that many pages use: the street sign (Plaque), ad card, header,
mobile menu, modal, toast message and empty state.
The modal should close with Esc or a click outside. After that, focus goes back to the button that opened it.
The blue street sign is the only strong visual element, so keep everything else calm.
Ad cards have no border and no shadow.
Use the yellow color only for the "post an ad" button.
```

## T5: Home page

```text
Build the home page from US-1.
At the top, show a title and a search box. Next to them, show a wall of street signs.
Each sign is an area of the city and opens the ads in that area.
Below that, show the 8 categories and then the newest ads.
Don't add fake numbers or fake customer reviews.
```

## T6: Search and filters

```text
Build the search page from US-2.
Keep all the filters in the URL, so they still work after a refresh or when someone shares the link.
On desktop, the filters stay on the side of the page. On mobile, they open in a modal.
Use the same filter component for both.
Screen readers should announce the number of results.
If there are no results, show a button that clears the filters.
```

## T7: Ad details page

```text
Build the ad page from US-3.
It needs a photo gallery with small previews, and the arrow keys should work too.
Show the phone number only after the user clicks the button.
Add buttons to save the ad and copy its link, and show some safety tips.
Add a simple map of the area, and say clearly that it is not exact.
Show similar ads at the bottom.
On mobile, keep the contact buttons at the bottom of the screen.
Ads that the user posts should open on this page too.
```

## T8: Post an ad

```text
Build the form from US-4. It has 4 steps, and the user can see which step they are on.
Use the validation function from lib/.
Add separators to the price while the user types, and show the price in words below it.
Save the draft automatically.
In the last step, show the ad the way a buyer will see it. Use the same ad card.
```

## T9: Saved ads, chat and my ads

```text
Build the pages from US-5, US-6 and US-7.
The chat replies are only samples, and the page must say this clearly.
Ask the user to confirm before an ad is deleted.
```

## T10: Testing

```text
Write a browser test with Playwright for every acceptance criterion. Test the production build.
Check that the pages don't scroll sideways at 360, 768 and 1440 pixels.
Write the real results in specs/05-test-report.md. Include the bugs you found and how you fixed them.
```

## T11: Use real photos

```text
Replace all the 3D product images with real photos.
Only use photos with a free license (Unsplash, CC0 or CC BY).
Write the source of every photo in public/photos/CREDITS.md.
Keep the files inside the project. Don't load them from another website.
The photo and the text of an ad must match. If there is no good photo for an ad, change the ad.
Crop the photo to a square on the cards, but show the full photo on the ad page.
Update the category images, the tests and the demo video too.
```
