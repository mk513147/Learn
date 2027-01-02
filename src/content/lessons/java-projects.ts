import type { JavaFile, Lesson } from '../types';
import { codeHas, found, printsLine } from './java-kit';

/**
 * Lessons for: java.lambdas-streams, java.annotations, java.maven, java.junit, java.library-app.
 *
 * Written for complete beginners (docs/product/content-style-guide.md, "Java lessons").
 * npm run check:java runs every program here with a real JDK.
 */

/* ================================================================== */
/* java.lambdas-streams                                                 */
/* ================================================================== */

const lambdasStreams: Lesson = {
  estimatedMinutes: 75,
  objectives: [
    { id: 'o1', text: 'Write a lambda and hand it to a method.' },
    { id: 'o2', text: 'Say which interface a lambda stands for: Predicate, Function, Consumer or Supplier.' },
    { id: 'o3', text: 'Process a list in steps with filter, map, sorted, limit and toList.' },
    { id: 'o4', text: 'Work out a sum, a count, an average or one line of text from a list.' },
    { id: 'o5', text: 'Explain why a stream without a last step does nothing.' },
  ],
  newTerms: [
    { term: 'lambda', plain: 'A small method without a name that you can hand to other code, such as `x -> x + 1`.' },
    { term: 'functional interface', plain: 'An interface with exactly one method that is still to be written. A lambda can stand in for it.' },
    { term: 'method reference', plain: 'A short way to point at a method that already exists, such as `String::length`.' },
    { term: 'stream', plain: 'A line of steps that the items of a list go through, one item after another.' },
    { term: 'last step', plain: 'The step that asks a stream for its result, such as `toList()`. Java calls it the terminal operation.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The conveyor belt in a packing hall',
      intro: 'Parcels lie in a pile. A belt carries them past a few workers, and each worker has a card that says what to do.',
      pairs: [
        { icon: '📦', everyday: 'The pile of parcels', idea: 'Your list. It stays as it was' },
        { icon: '🏭', everyday: 'The belt', idea: 'The [[stream]]: items pass by one at a time' },
        { icon: '📝', everyday: 'The card in a worker\'s hand: "take off everything under 5 kg"', idea: 'The [[lambda]]: a small piece of work you hand over' },
        { icon: '🚚', everyday: 'The driver at the end who asks for the parcels', idea: 'The [[last step]]. Without it, nobody switches the belt on' },
      ],
      limits: 'A real belt can start again with the same parcels. A Java stream works only once. For a second round you ask the list for a new one.',
    },
    {
      kind: 'text',
      heading: 'A method without a name',
      body: 'In JavaScript you wrote small functions with an arrow, such as `x => x + 1`. Java has the same idea with a thinner arrow: `x -> x + 1`.\n\nLeft of the arrow is what goes in. Right of the arrow is what comes out. This is called a [[lambda]].\n\nYou use one when another method needs a small piece of work from you. It asks "which ones?" or "what should I do with each?", and your lambda is the answer.',
    },
    {
      kind: 'code',
      heading: 'Handing over a piece of work',
      language: 'java',
      code: `List<String> guests = new ArrayList<>(List.of("Bo", "Samira", "Al", "Viktor"));

// removeIf asks: "Should this one go?" It asks once for each name.
guests.removeIf(name -> name.length() < 3);

// forEach asks: "What should I do with this one?"
guests.forEach(name -> System.out.println("Welcome, " + name));`,
      caption: 'This prints a welcome for Samira and for Viktor. You never wrote a loop: the list does the repeating.',
    },
    {
      kind: 'code',
      heading: 'How a lambda is written',
      language: 'java',
      code: `Function<Integer, Integer> twice = n -> n * 2;              // one input
BiFunction<Integer, Integer, Integer> add = (a, b) -> a + b;  // two inputs need brackets
Supplier<String> greeting = () -> "Good evening";             // no input: empty brackets
Function<Integer, String> size = n -> {                       // more lines: braces and return
    if (n > 100) return "big";
    return "small";
};

System.out.println(twice.apply(4));      // 8
System.out.println(add.apply(2, 3));     // 5
System.out.println(greeting.get());      // Good evening
System.out.println(size.apply(150));     // big`,
      caption: 'Without braces, the result is given back by itself. With braces, you write `return` yourself. The words on the left, such as Function, are the types of these lambdas. They are explained next.',
    },
    {
      kind: 'text',
      heading: 'What type does a lambda have?',
      body: 'Everything in Java has a type, and so does a lambda. Its type is always an interface.\n\nThe interface must have exactly one method that is still to be written. Then Java knows which method your lambda fills in. Such an interface is called a [[functional interface]].\n\nYou can write one yourself. Mostly you use the ready-made ones from `java.util.function`.',
    },
    {
      kind: 'steps',
      heading: 'Four interfaces to recognise',
      steps: [
        { title: '`Predicate<T>`', detail: 'Answers yes or no about a T. Its method is `test`. Example: `film -> film.minutes() > 120`.' },
        { title: '`Function<T, R>`', detail: 'Turns a T into an R. Its method is `apply`. Example: `film -> film.title()`.' },
        { title: '`Consumer<T>`', detail: 'Does something with a T and gives nothing back. Its method is `accept`. Example: `film -> System.out.println(film)`.' },
        { title: '`Supplier<T>`', detail: 'Takes nothing and gives you a T. Its method is `get`. Example: `() -> "no title"`.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Your own one, and a shorter way to write it',
      language: 'java',
      code: `interface PriceRule {
    double apply(double price);
}

PriceRule halfPrice = price -> price / 2;
PriceRule roundUp = Math::ceil;      // the same as: price -> Math.ceil(price)

System.out.println(halfPrice.apply(9));    // 4.5
System.out.println(roundUp.apply(4.2));    // 5.0`,
      caption: '`Math::ceil` is a [[method reference]]. Use it when a lambda would only pass its input on to a method that already exists.',
    },
    {
      kind: 'code',
      heading: 'From a loop to a stream',
      language: 'java',
      code: `List<Integer> weights = List.of(4, 9, 7);

// The loop you know
List<Integer> heavy = new ArrayList<>();
for (int w : weights) {
    if (w > 5) {
        heavy.add(w);
    }
}
System.out.println(heavy);       // [9, 7]

// The same with a stream
List<Integer> heavyToo = weights.stream()
    .filter(w -> w > 5)          // keep an item when the answer is yes
    .toList();                   // put what is left in a new list
System.out.println(heavyToo);    // [9, 7]`,
      caption: 'Both do the same work. The loop says how to do it, one action at a time. The stream only says what you want.',
    },
    {
      kind: 'steps',
      heading: 'The steps you will use most',
      steps: [
        { title: '`filter(w -> w > 5)`', detail: 'Keeps an item when the answer is yes. Fewer items may come out, but they do not change.' },
        { title: '`map(w -> w + " kg")`', detail: 'Replaces each item with something else. The same number of items comes out.' },
        { title: '`sorted()`', detail: 'With empty brackets, it uses the natural order: low to high, or the alphabet. You can also hand it a Comparator.' },
        { title: '`limit(3)`', detail: 'Lets the first three items through and stops after that.' },
        { title: '`toList()`', detail: 'A last step: puts everything in a new list.' },
        { title: '`forEach(System.out::println)`', detail: 'Another last step: does something with each item. Here it prints each one on its own line.' },
      ],
    },
    {
      kind: 'trace',
      heading: 'Parcels on the belt',
      intro: 'This program keeps the parcels over 5 kg and makes a label for each. Watch the order: every parcel goes down the whole belt before the next one starts.',
      language: 'java',
      code: `List<Integer> weights = List.of(4, 9, 7);
List<String> labels = weights.stream()
    .filter(w -> w > 5)
    .map(w -> w + " kg")
    .toList();
System.out.println(labels);`,
      steps: [
        { line: 1, say: 'A list with three weights.', vars: { weights: '[4, 9, 7]' } },
        { line: 2, say: '`stream()` sets up a belt. Nothing moves yet.', vars: { weights: '[4, 9, 7]' } },
        { line: 5, say: '`toList()` is the last step. It asks for results, so the belt starts now.', vars: { weights: '[4, 9, 7]' } },
        { line: 3, say: 'The first parcel: is 4 more than 5? No. It leaves the belt here.', vars: { weights: '[4, 9, 7]', w: '4' } },
        { line: 3, say: 'The second parcel: is 9 more than 5? Yes, so it moves on.', vars: { weights: '[4, 9, 7]', w: '9' } },
        { line: 4, say: '`map` turns the number 9 into the text "9 kg".', vars: { weights: '[4, 9, 7]', w: '9' } },
        { line: 3, say: 'The third parcel: 7 is more than 5, so it stays.', vars: { weights: '[4, 9, 7]', w: '7' } },
        { line: 4, say: '`map` makes the text "7 kg".', vars: { weights: '[4, 9, 7]', w: '7' } },
        { line: 2, say: 'The belt is empty. The new list goes into labels. The old list has not changed.', vars: { weights: '[4, 9, 7]', labels: '["9 kg", "7 kg"]' } },
        { line: 6, say: 'Print the new list.', vars: { weights: '[4, 9, 7]', labels: '["9 kg", "7 kg"]' }, out: '[9 kg, 7 kg]' },
      ],
    },
    {
      kind: 'code',
      heading: 'A sorting rule gets shorter and shorter',
      language: 'java',
      code: `record Film(String title, int minutes) {}

List<Film> films = new ArrayList<>(List.of(new Film("Moon Bakery", 95), new Film("Fog", 80)));

// A lambda can be a Comparator: two films go in, a number comes out
films.sort((a, b) -> Integer.compare(a.minutes(), b.minutes()));

// Shorter: only say which number to compare
films.sort(Comparator.comparingInt(film -> film.minutes()));

// Shorter still, with a method reference
films.sort(Comparator.comparingInt(Film::minutes));

System.out.println(films.get(0).title());   // Fog: the shortest film`,
      caption: 'These three lines do the same. In an earlier lesson you wrote a whole class for this. For numbers with a decimal point there is comparingDouble. Add .reversed() for the highest first.',
    },
    {
      kind: 'code',
      heading: 'Sort, then take the first few',
      language: 'java',
      code: `record Film(String title, String genre, int minutes) {}

List<Film> films = List.of(
    new Film("Moon Bakery", "comedy", 95),
    new Film("The Long Road", "drama", 160),
    new Film("Two Left Shoes", "comedy", 110));

List<String> longest = films.stream()
    .sorted(Comparator.comparingInt(Film::minutes).reversed())  // longest first
    .limit(2)                                                   // keep two
    .map(Film::title)                                           // only the title
    .toList();

System.out.println(longest);   // [The Long Road, Two Left Shoes]`,
      caption: 'Read it from top to bottom, like a recipe. `Film::minutes` tells the comparator which number to compare. The list from `toList()` cannot be changed later.',
    },
    {
      kind: 'code',
      heading: 'From many items to one answer',
      language: 'java',
      code: `List<Integer> tickets = List.of(3, 1, 5);

int sold = tickets.stream().mapToInt(n -> n).sum();                    // 9
long bigOrders = tickets.stream().filter(n -> n >= 3).count();         // 2
double average = tickets.stream().mapToInt(n -> n).average().orElse(0); // 3.0
String line = List.of("Ada", "Bo").stream().collect(Collectors.joining(", ")); // Ada, Bo

System.out.println(sold + " " + bigOrders + " " + average + " " + line);`,
      caption: '`mapToInt` and `mapToDouble` make a stream of plain numbers, which knows `sum` and `average`. An empty list has no average. So `average` gives a box that may be empty, and you say what to use then.',
    },
    {
      kind: 'code',
      heading: 'The same with your own records',
      language: 'java',
      code: `record Ticket(String film, double price) {}

List<Ticket> tickets = List.of(new Ticket("Fog", 9.5), new Ticket("Ash", 6.0));

double paid = tickets.stream()
    .mapToDouble(Ticket::price)          // from a ticket to its price
    .sum();
System.out.println(paid);                // 15.5

String poster = tickets.stream()
    .map(Ticket::film)                   // from a ticket to the name of its film
    .sorted()                            // in the order of the alphabet
    .collect(Collectors.joining(", "));  // one text, with ", " in between
System.out.println(poster);              // Ash, Fog`,
      caption: 'A record has several values, so first say which one you need. `Ticket::price` is short for `ticket -> ticket.price()`.',
    },
    {
      kind: 'code',
      heading: 'Sorting items into groups',
      language: 'java',
      code: `record Film(String title, String genre) {}

List<Film> films = List.of(
    new Film("Moon Bakery", "comedy"), new Film("The Long Road", "drama"), new Film("Two Left Shoes", "comedy"));

Map<String, List<Film>> byGenre = films.stream().collect(Collectors.groupingBy(Film::genre));
System.out.println(byGenre.get("comedy").size());   // 2

// The same, but with a count for each group, and the keys in alphabetical order:
Map<String, Long> counts = films.stream()
    .collect(Collectors.groupingBy(Film::genre, TreeMap::new, Collectors.counting()));
System.out.println(counts);                         // {comedy=2, drama=1}`,
      caption: 'The short form usually gives you a HashMap, so do not count on any order of its keys. `TreeMap::new` asks for a map that sorts its keys.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'No last step, no work',
      body: '`filter`, `map`, `sorted` and `limit` only describe the belt. The work starts at the [[last step]]: `toList`, `forEach`, `count`, `sum` or `collect`.\n\nForget it, and your program does nothing at all. Java shows no error.\n\nA stream also works only once. Using it a second time stops the program with an `IllegalStateException`. Ask the list for a new one instead.',
    },
    {
      kind: 'text',
      heading: 'When a plain loop is clearer',
      body: 'Streams are good for "take these, change them, collect them". A `for` loop is often better when:\n\n- you want to change several variables along the way;\n- you want to stop in the middle for a special reason;\n- you need the position of each item, such as "number 3".\n\nA lambda may read a variable from outside only if that variable never changes. So a line such as `total = total + n` inside a lambda does not build when total is a variable of your method. Use `sum()`, or use a loop.\n\nBoth ways are fine Java. Choose the one your colleague will understand first.',
    },
    {
      kind: 'summary',
      points: [
        'A lambda is a small method without a name: input, arrow, result.',
        'Its type is an interface with exactly one method that is still to be written.',
        'A stream sends the items of a list through steps. The list itself does not change.',
        'filter chooses, map changes, sorted orders, limit cuts off.',
        'Nothing happens until the last step asks for a result.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `films.stream().filter(...)` and expecting films to be shorter.', why: 'A stream never changes the list it came from.', fix: 'Finish with `toList()` and store the result in a new variable.' },
    { mistake: 'Putting `limit` before `sorted`.', why: 'The steps run in the order you write them. You would sort only the first few items.', fix: 'Sort first, then cut off.' },
    { mistake: 'Mixing up `filter` and `map`.', why: '`filter` needs a yes or no and keeps the item as it is. `map` replaces each item with something else.', fix: 'Ask yourself: do I want fewer items, or different items?' },
  ],
  realWorld: [
    'Web shops use streams to turn a list of orders into a report: only the paid ones, sorted by date, with a total.',
    'Buttons in Java apps for Windows and Mac get a lambda that says what a click should do.',
    'Most Java code from the last ten years has streams in it. Being able to read them is as useful as writing them.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'fruit-stand',
      title: 'Warm-Up: The Fruit Stand',
      brief: 'Each job needs one lambda or one extra step. Run the program after every job and look at what changed.',
      difficulty: 1,
      xp: 50,
      hints: [
        'For job 1: `fruit.removeIf(name -> name.equals("fig"));`.',
        'For job 2, put `.filter(name -> name.length() > 4)` between `.stream()` and `.toList()`.',
        'For job 3, put `.map(name -> name.toUpperCase())` in the same place.',
        'For job 4: `fruit.forEach(name -> System.out.println("Fresh " + name));`.',
      ],
      starter: [{
        name: 'Main.java',
        source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> fruit = new ArrayList<>(List.of("kiwi", "fig", "banana", "plum"));

        // 1. The figs are sold out. Take "fig" out of the list with removeIf.

        System.out.println("Left: " + fruit);

        // 2. Add a step filter: keep only names with more than 4 letters.
        List<String> longNames = fruit.stream()
            .toList();
        System.out.println("Long names: " + longNames);

        // 3. Add a step map: turn each name into capital letters.
        List<String> signs = fruit.stream()
            .toList();
        System.out.println("Signs: " + signs);

        // 4. Use forEach on fruit to print one line for each name:
        //    Fresh kiwi
    }
}
`,
      }],
      solution: [{
        name: 'Main.java',
        source: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> fruit = new ArrayList<>(List.of("kiwi", "fig", "banana", "plum"));

        // 1. The figs are sold out. Take "fig" out of the list with removeIf.
        fruit.removeIf(name -> name.equals("fig"));
        System.out.println("Left: " + fruit);

        // 2. Add a step filter: keep only names with more than 4 letters.
        List<String> longNames = fruit.stream()
            .filter(name -> name.length() > 4)
            .toList();
        System.out.println("Long names: " + longNames);

        // 3. Add a step map: turn each name into capital letters.
        List<String> signs = fruit.stream()
            .map(name -> name.toUpperCase())
            .toList();
        System.out.println("Signs: " + signs);

        // 4. Use forEach on fruit to print one line for each name:
        //    Fresh kiwi
        fruit.forEach(name -> System.out.println("Fresh " + name));
    }
}
`,
      }],
      tests: [
        { id: 't1', description: 'removeIf takes the fig out of the list', assert: `${printsLine('Left:', 'Left: [kiwi, banana, plum]')} && ${codeHas('Main.java', ['fruit.removeIf('], 'fruit.removeIf(...) in your code', 'no removeIf')}` },
        { id: 't2', description: 'filter keeps only the name with more than 4 letters', assert: `${printsLine('Long names:', 'Long names: [banana]')} && ${codeHas('Main.java', ['.filter('], 'a step filter in your code', 'no filter')}` },
        { id: 't3', description: 'map turns the names into capital letters', assert: `${printsLine('Signs:', 'Signs: [KIWI, BANANA, PLUM]')} && ${codeHas('Main.java', ['.map('], 'a step map in your code', 'no map')}` },
        { id: 't4', description: 'forEach prints a line with Fresh for each fruit', assert: `${printsLine('Fresh kiwi', 'Fresh kiwi')} && ${printsLine('Fresh plum', 'Fresh plum')} && ${codeHas('Main.java', ['.forEach('], 'forEach in your code', 'no forEach')}` },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'bakery-reports',
      title: 'Bakery Reports',
      brief: 'A bakery wants five small reports about its breads. Write each one with a stream. Every report must work for any list, not only for the one in Main.java.',
      difficulty: 3,
      xp: 120,
      hints: [
        'Every report starts with `breads.stream()`. Then ask yourself: fewer items, or different items?',
        'For report 1: `filter` with `b.price() <= max`, then `map(Bread::name)`, then `toList()`.',
        'For reports 2 and 3: `mapToDouble(Bread::price)`, then `sum()`, or `average()` and `orElse(0)`.',
        'For report 4: `sorted(Comparator.comparingDouble(Bread::price).reversed())`, then `limit(n)`. Report 5 ends with `collect(Collectors.joining(", "))`.',
      ],
      starter: [{
        name: 'Bakery.java',
        source: `import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

public class Bakery {

    // 1. The names of all breads that cost max or less, in the order of the list.
    public static List<String> namesUpTo(List<Bread> breads, double max) {
        return List.of();
    }

    // 2. The price of all breads together.
    public static double total(List<Bread> breads) {
        return -1;
    }

    // 3. The average price. An empty list gives 0.
    public static double average(List<Bread> breads) {
        return -1;
    }

    // 4. The names of the n breads with the highest price, highest first.
    public static List<String> mostExpensive(List<Bread> breads, int n) {
        return List.of();
    }

    // 5. All names in alphabetical order, in one text, with ", " between them.
    public static String sign(List<Bread> breads) {
        return "";
    }
}
`,
      }],
      solution: [{
        name: 'Bakery.java',
        source: `import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

public class Bakery {

    // 1. The names of all breads that cost max or less, in the order of the list.
    public static List<String> namesUpTo(List<Bread> breads, double max) {
        return breads.stream()
            .filter(b -> b.price() <= max)
            .map(Bread::name)
            .toList();
    }

    // 2. The price of all breads together.
    public static double total(List<Bread> breads) {
        return breads.stream().mapToDouble(Bread::price).sum();
    }

    // 3. The average price. An empty list gives 0.
    public static double average(List<Bread> breads) {
        return breads.stream().mapToDouble(Bread::price).average().orElse(0);
    }

    // 4. The names of the n breads with the highest price, highest first.
    public static List<String> mostExpensive(List<Bread> breads, int n) {
        return breads.stream()
            .sorted(Comparator.comparingDouble(Bread::price).reversed())
            .limit(n)
            .map(Bread::name)
            .toList();
    }

    // 5. All names in alphabetical order, in one text, with ", " between them.
    public static String sign(List<Bread> breads) {
        return breads.stream()
            .map(Bread::name)
            .sorted()
            .collect(Collectors.joining(", "));
    }
}
`,
      }],
      support: [
        { name: 'Bread.java', source: 'public record Bread(String name, double price) {}\n' },
        {
          name: 'Main.java',
          source: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Bread> breads = List.of(
            new Bread("rye", 4.5), new Bread("baguette", 2.0),
            new Bread("walnut", 5.5), new Bread("bun", 1.0));

        System.out.println("Up to 2.0: " + Bakery.namesUpTo(breads, 2.0));
        System.out.println("Total: " + Bakery.total(breads));
        System.out.println("Average: " + Bakery.average(breads));
        System.out.println("Top 2: " + Bakery.mostExpensive(breads, 2));
        System.out.println("Sign: " + Bakery.sign(breads));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'Report 1 keeps the breads that cost max or less, in the order of the list', assert: 'Check.same(List.of("roll", "bun"), Bakery.namesUpTo(List.of(new Bread("cake", 9), new Bread("roll", 3), new Bread("bun", 1)), 3))' },
        { id: 't2', description: 'Report 2 adds all prices', assert: 'Check.same(13.0, Bakery.total(List.of(new Bread("cake", 9), new Bread("roll", 3), new Bread("bun", 1)))) && Check.same(0.0, Bakery.total(List.of()))' },
        { id: 't3', description: 'Report 3 gives the average, and 0 for an empty list', assert: 'Check.same(2.5, Bakery.average(List.of(new Bread("roll", 4), new Bread("bun", 1)))) && Check.same(0.0, Bakery.average(List.of()))' },
        { id: 't4', description: 'Report 4 gives the n highest prices, highest first', assert: 'Check.same(List.of("cake", "pie"), Bakery.mostExpensive(List.of(new Bread("bun", 1), new Bread("pie", 7), new Bread("roll", 3), new Bread("cake", 9)), 2)) && Check.same(List.of("cake"), Bakery.mostExpensive(List.of(new Bread("pie", 7), new Bread("cake", 9)), 1))' },
        { id: 't5', description: 'Report 5 joins the names in alphabetical order', assert: 'Check.same("bun, cake, roll", Bakery.sign(List.of(new Bread("roll", 3), new Bread("cake", 9), new Bread("bun", 1)))) && Check.same("bun", Bakery.sign(List.of(new Bread("bun", 1))))' },
        { id: 't6', description: 'The reports use streams', assert: codeHas('Bakery.java', ['.stream()'], 'a stream in Bakery.java', 'no .stream() in your code') },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'java',
      id: 'silent-loudspeaker',
      title: 'Bug Hunt: The Silent Loudspeaker',
      brief: 'The loudspeaker at a train station stays silent, names the wrong trains and then stops with an error. Find the three mistakes in Announcer.java.',
      difficulty: 3,
      xp: 110,
      hints: [
        'sayLate: which step switches the belt on?',
        'latestTwo: the steps run in the order in which they are written.',
        'summary: a stream works only once. Count how often `all` is used.',
      ],
      starter: [{
        name: 'Announcer.java',
        source: `import java.util.Comparator;
import java.util.List;
import java.util.stream.Stream;

public class Announcer {

    // Prints one line for every train that is late.
    public static void sayLate(List<Train> trains) {
        trains.stream()
            .filter(t -> t.minutesLate() > 0)
            .map(t -> t.name() + " is " + t.minutesLate() + " minutes late");
    }

    // The names of the two trains with the longest delay, longest first.
    public static List<String> latestTwo(List<Train> trains) {
        return trains.stream()
            .limit(2)
            .sorted(Comparator.comparingInt(Train::minutesLate).reversed())
            .map(Train::name)
            .toList();
    }

    // For example: 3 trains, 20 minutes late in total
    public static String summary(List<Train> trains) {
        Stream<Train> all = trains.stream();
        long count = all.count();
        int minutes = all.mapToInt(Train::minutesLate).sum();
        return count + " trains, " + minutes + " minutes late in total";
    }
}
`,
      }],
      solution: [{
        name: 'Announcer.java',
        source: `import java.util.Comparator;
import java.util.List;

public class Announcer {

    // Prints one line for every train that is late.
    public static void sayLate(List<Train> trains) {
        trains.stream()
            .filter(t -> t.minutesLate() > 0)
            .map(t -> t.name() + " is " + t.minutesLate() + " minutes late")
            .forEach(System.out::println);
    }

    // The names of the two trains with the longest delay, longest first.
    public static List<String> latestTwo(List<Train> trains) {
        return trains.stream()
            .sorted(Comparator.comparingInt(Train::minutesLate).reversed())
            .limit(2)
            .map(Train::name)
            .toList();
    }

    // For example: 3 trains, 20 minutes late in total
    public static String summary(List<Train> trains) {
        int minutes = trains.stream().mapToInt(Train::minutesLate).sum();
        return trains.size() + " trains, " + minutes + " minutes late in total";
    }
}
`,
      }],
      support: [
        { name: 'Train.java', source: 'public record Train(String name, int minutesLate) {}\n' },
        {
          name: 'Main.java',
          source: `import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Train> trains = List.of(new Train("Harbour Line", 0), new Train("Night Star", 5), new Train("Coast Runner", 15));
        Announcer.sayLate(trains);
        System.out.println("Longest delays: " + Announcer.latestTwo(trains));
        System.out.println(Announcer.summary(trains));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'sayLate prints one line for each late train', assert: 'Check.same("A is 4 minutes late\\nC is 1 minutes late", Check.prints(() -> Announcer.sayLate(List.of(new Train("A", 4), new Train("B", 0), new Train("C", 1)))))' },
        { id: 't2', description: 'sayLate prints nothing when every train is on time', assert: 'Check.same("", Check.prints(() -> Announcer.sayLate(List.of(new Train("A", 0)))))' },
        { id: 't3', description: 'latestTwo looks at all trains, not only the first two', assert: 'Check.same(List.of("D", "B"), Announcer.latestTwo(List.of(new Train("A", 1), new Train("B", 8), new Train("C", 0), new Train("D", 30))))' },
        { id: 't4', description: 'summary counts the trains and adds the minutes', assert: 'Check.same("4 trains, 39 minutes late in total", Announcer.summary(List.of(new Train("A", 1), new Train("B", 8), new Train("C", 0), new Train("D", 30))))' },
        { id: 't5', description: 'The whole program runs to the end', assert: 'Check.same("Night Star is 5 minutes late\\nCoast Runner is 15 minutes late\\nLongest delays: [Coast Runner, Night Star]\\n3 trains, 20 minutes late in total", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were three mistakes:\n\n- `sayLate` had no last step. The belt was described but never switched on, so nothing was printed.\n- `latestTwo` cut the list down to two before sorting. The steps run in the order in which you write them.\n- `summary` used the same stream twice. After `count()` it was used up, and Java stopped with an IllegalStateException.\n\nOnly the third mistake gave an error message. The other two were quiet, and that is why the last step and the order deserve a second look.',
    },
    {
      kind: 'match',
      id: 'which-interface',
      title: 'Which Interface Is It?',
      brief: 'Drop each lambda on the interface it fits. Look at what goes in and what comes out.',
      difficulty: 2,
      xp: 60,
      hints: ['Yes or no? Then it is a Predicate.', 'Nothing before the arrow means a Supplier.'],
      targets: [
        { id: 'predicate', label: 'Predicate', detail: 'Something in, yes or no out' },
        { id: 'function', label: 'Function', detail: 'Something in, something else out' },
        { id: 'consumer', label: 'Consumer', detail: 'Something in, nothing out' },
        { id: 'supplier', label: 'Supplier', detail: 'Nothing in, something out' },
      ],
      cards: [
        { id: 'c1', label: '`name -> name.isBlank()`', targetId: 'predicate', wrongFeedback: '`isBlank` answers true or false.' },
        { id: 'c2', label: '`name -> name.toUpperCase()`', targetId: 'function', wrongFeedback: 'A text goes in and another text comes out.' },
        { id: 'c3', label: '`name -> System.out.println(name)`', targetId: 'consumer', wrongFeedback: 'It prints, and gives nothing back.' },
        { id: 'c4', label: '`() -> new ArrayList<String>()`', targetId: 'supplier', wrongFeedback: 'The empty brackets show that nothing goes in. A new list comes out.' },
        { id: 'c5', label: '`price -> price > 10`', targetId: 'predicate', wrongFeedback: 'A comparison gives true or false.' },
        { id: 'c6', label: '`film -> film.title()`', targetId: 'function', wrongFeedback: 'A film goes in and its title comes out.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Follow the Belt',
      brief: 'Run each stream in your head, one item at a time.',
      difficulty: 3,
      xp: 90,
      hints: ['Go through the steps in the order in which they are written.', 'Look for the last step first.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `List<Integer> seats = List.of(2, 6, 3);
int total = seats.stream()
    .filter(n -> n > 2)
    .mapToInt(n -> n * 10)
    .sum();
System.out.println(total);`,
          accept: ['90'], explanation: '2 leaves the belt. 6 becomes 60 and 3 becomes 30. Together that is 90.',
        },
        {
          id: 'q2', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `List<String> pets = List.of("cat", "horse");
pets.stream().map(p -> {
    System.out.println(p);
    return p.length();
});
System.out.println("end");`,
          options: [
            { id: 'a', text: 'cat, horse and end, on three lines', feedback: 'Look for the last step. Is there one?' },
            { id: 'b', text: '3, 5 and end, on three lines', feedback: 'Nobody prints the lengths, and nothing starts the belt.' },
            { id: 'c', text: 'end' },
            { id: 'd', text: 'Nothing: the program stops with an error', feedback: 'Java gives no error here. That is what makes this trap hard to see.' },
          ],
          correct: ['c'], explanation: 'There is no last step, so the lambda never runs. Only the last line prints.',
        },
        {
          id: 'q3', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `List<String> teams = List.of("Owls", "Bears", "Ants", "Foxes");
System.out.println(teams.stream()
    .sorted()
    .limit(2)
    .collect(Collectors.joining("+")));`,
          accept: ['Ants+Bears'], explanation: 'First the names are sorted: Ants, Bears, Foxes, Owls. Then the first two are joined with a plus.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'Which interface can a lambda stand in for?',
          options: [
            { id: 'a', text: 'Any interface', feedback: 'With two methods to write, Java could not know which one your lambda is.' },
            { id: 'b', text: 'One with exactly one method that is still to be written' },
            { id: 'c', text: 'Only the ones in java.util.function', feedback: 'Your own interface works too, if it has one method to write.' },
          ],
          correct: ['b'], explanation: 'With exactly one open method, there is no doubt which method the lambda fills in.',
        },
        {
          id: 'q5', type: 'choice', style: 'code-reading', prompt: 'What happens on the last line?', codeLanguage: 'java',
          code: `Stream<String> names = List.of("Ada", "Bo").stream();
System.out.println(names.count());
System.out.println(names.toList());`,
          options: [
            { id: 'a', text: 'It prints [Ada, Bo]', feedback: 'It would, with a new stream. This one is used up.' },
            { id: 'b', text: 'It prints an empty list', feedback: 'Java does not hide the problem behind an empty list.' },
            { id: 'c', text: 'The program does not build', feedback: 'The compiler does not notice this. The problem appears while the program runs.' },
            { id: 'd', text: 'The program stops with an IllegalStateException' },
          ],
          correct: ['d'], explanation: '`count()` was the last step for this stream. A stream works only once.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'You want the titles of all films, in capital letters. Which step do you need?',
          options: [
            { id: 'a', text: 'map' },
            { id: 'b', text: 'filter', feedback: 'filter only keeps or drops items. It cannot change them.' },
            { id: 'c', text: 'limit', feedback: 'limit only cuts off after a number of items.' },
          ],
          correct: ['a'], explanation: 'You want the same number of items, but different ones. That is what map does.',
        },
      ],
    },
  ],
  masteryRequires: ['bakery-reports', 'quiz'],
};

/* ================================================================== */
/* java.annotations                                                     */
/* ================================================================== */

const annotations: Lesson = {
  estimatedMinutes: 65,
  objectives: [
    { id: 'o1', text: 'Explain what an annotation is, and who reads it.' },
    { id: 'o2', text: 'Use @Override, @Deprecated, @FunctionalInterface and @SuppressWarnings.' },
    { id: 'o3', text: 'Give an annotation values in brackets.' },
    { id: 'o4', text: 'Write your own annotation and a small program that acts on it.' },
  ],
  newTerms: [
    { term: 'Spring', plain: 'A popular toolkit for Java web applications. It has a module of its own in this app.', concept: 'spring' },
    { term: 'annotation', plain: 'A note in your code that starts with @. It does nothing by itself: something has to read it.' },
    { term: 'compiler warning', plain: 'A message from the compiler about code that builds, but may be a mistake.', concept: 'compilation' },
    { term: 'retention', plain: 'How long a note is kept: only in your code, or until the program runs.' },
    { term: 'reflection', plain: 'Code that looks at classes while the program runs: which methods do they have, and which notes?' },
    { term: 'functional interface', plain: 'An interface with exactly one method that is still to be written. The next lessons use them a lot.', concept: 'java-lambdas' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Stickers on a parcel',
      intro: 'You put a sticker on a parcel: FRAGILE. The sticker does not hold the parcel, and it cannot carry it. It works only because somebody reads it.',
      pairs: [
        { icon: '📦', everyday: 'The parcel', idea: 'Your class or your method' },
        { icon: '🏷️', everyday: 'The sticker on it', idea: 'The [[annotation]]: a note that starts with @' },
        { icon: '✍️', everyday: 'The blank on a sticker: "Deliver before ..."', idea: 'A value in brackets, such as `minutes = 10`' },
        { icon: '🚚', everyday: 'The driver who reads it and acts', idea: 'The reader: the compiler, a tool, or a program' },
      ],
      limits: 'A driver can understand a sticker they have never seen. A program cannot. It knows only the notes that somebody wrote it for.',
    },
    {
      kind: 'text',
      heading: 'A note for somebody else',
      body: 'You have already seen one: `@Override` above a method. It is an [[annotation]], a note stuck to the code right below it.\n\nA note never changes what your code does. The method below runs exactly the same with it and without it.\n\nSo with every annotation you meet, ask one question: **who reads it?** The answer tells you what it is good for.',
    },
    {
      kind: 'code',
      heading: '@Override catches a slip: this does not build',
      language: 'java',
      code: `class Radio {
    void play() { System.out.println("Music"); }
}

class KitchenRadio extends Radio {
    @Override
    void paly() { System.out.println("Quiet music"); }   // a typing mistake
}`,
      caption: 'This does not build, and that is good. The compiler reads the note, looks for a method called paly in Radio, and finds none.',
    },
    {
      kind: 'code',
      heading: 'What the compiler answers',
      language: 'text',
      code: 'error: method does not override or implement a method from a supertype\n    @Override\n    ^',
      caption: 'Without the note, the class would build with two methods, play and paly. The kitchen radio would play loud music, and you would wonder why.',
    },
    {
      kind: 'steps',
      heading: 'Four ready-made notes, and who reads them',
      steps: [
        { title: '`@Override`', detail: 'Read by the compiler. "This method replaces one from above." If that is not true, the code does not build.' },
        { title: '`@Deprecated`', detail: 'Read by the compiler and your editor. "Do not use this any more." Code that still uses it builds, with a [[compiler warning]]. Editors cross the name out.' },
        { title: '`@FunctionalInterface`', detail: 'Read by the compiler. "This interface has exactly one method to write." Add a second one, and it does not build.' },
        { title: '`@SuppressWarnings`', detail: 'Read by the compiler. "I have checked this. Do not warn me here."' },
      ],
    },
    {
      kind: 'code',
      heading: 'Notes with values in brackets',
      language: 'java',
      code: `@FunctionalInterface
interface Discount {
    double apply(double price);
}

class TicketShop {
    @Deprecated(since = "2.0", forRemoval = true)
    int oldPrice() { return 8; }

    int price() { return 9; }
}

class Office {
    // One value, so its name may be left out. We know that oldPrice will be removed.
    @SuppressWarnings("removal")
    int compare(TicketShop shop) { return shop.price() - shop.oldPrice(); }
}

System.out.println(new Office().compare(new TicketShop()));   // 1`,
      caption: 'Values are written as `name = value`. When you give only one value and its name is `value`, you may leave the name out.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Do not switch off the smoke alarm',
      body: '`@SuppressWarnings` does not fix a problem. It only makes the compiler quiet about it.\n\nRead the warning first, and fix the cause if you can. If you are sure the code is right, put the note on the smallest piece of code possible. Then add a comment that says why.',
    },
    {
      kind: 'code',
      heading: 'Making your own note',
      language: 'java',
      code: `import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

// Retention: keep the note until the program runs.
// Target: it may only be put on methods.
@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Chore {
    int minutes();                    // a value you must give
    String who() default "anyone";    // a value you may leave out
}

class Kitchen {
    @Chore(minutes = 10, who = "Mina")
    public void washUp() { System.out.println("Plates are clean"); }

    @Chore(minutes = 2)
    public void waterPlants() { System.out.println("Plants are happy"); }
}`,
      caption: 'You make a note with `@interface`. Its values look like methods without a body. After `default` comes the value that is used when you give none.',
    },
    {
      kind: 'pipeline',
      heading: 'How long does a note live?',
      intro: 'This is called [[retention]]. Follow a note from your code to the running program.',
      stages: [
        { name: 'In your code', detail: 'Every note is here. The compiler and your editor can read it.', view: 'Kitchen.java\n  @Override\n  @Chore(minutes = 2)' },
        { name: 'SOURCE stops here', detail: 'Notes such as @Override are for the compiler only. They are not written into the built file.', view: '@Override  --> gone' },
        { name: 'CLASS stops here', detail: 'This is what you get when you do not say anything. The note is in the built file, but a running program cannot see it.', view: 'Kitchen.class\n  @Chore (hidden)' },
        { name: 'RUNTIME goes all the way', detail: 'The note is still there while the program runs. Now your own code can ask for it.', view: 'running program\n  @Chore(minutes = 2)' },
        { name: 'Somebody reads it', detail: 'Without this last stage, nothing happens. A note needs a reader.', view: 'reader: "2 minutes? OK!"' },
      ],
    },
    {
      kind: 'text',
      heading: 'Writing the reader',
      body: 'A program can look at its own classes while it runs. This is called [[reflection]].\n\n- `Kitchen.class` is an object that describes the class Kitchen.\n- `getDeclaredMethods()` gives all its methods, in no fixed order.\n- `isAnnotationPresent(Chore.class)` asks whether a method has the note.\n- `getAnnotation(Chore.class)` gives the note, so that you can read its values. Without a note it gives `null`.\n- `method.invoke(kitchen)` runs the method on that object.\n\nDo you have only an object, and not the name of its class? Then `kitchen.getClass()` gives the same description as `Kitchen.class`.\n\n`invoke` can throw checked exceptions, so `main` says `throws Exception` here.',
    },
    {
      kind: 'trace',
      heading: 'A program that reads notes',
      intro: 'The class Door has one method with a note and one without. Watch which one runs.',
      language: 'java',
      code: `import java.lang.annotation.*;
import java.lang.reflect.Method;

@Retention(RetentionPolicy.RUNTIME)
@interface AtOpening { int hour(); }

class Door {
    @AtOpening(hour = 9)
    public void unlock() { System.out.println("Door is open"); }
    public void repair() { System.out.println("Hammering"); }
}

public class Main {
    public static void main(String[] args) throws Exception {
        Door door = new Door();
        Method unlock = Door.class.getDeclaredMethod("unlock");
        Method repair = Door.class.getDeclaredMethod("repair");
        for (Method m : new Method[] { unlock, repair }) {
            if (m.isAnnotationPresent(AtOpening.class)) {
                AtOpening note = m.getAnnotation(AtOpening.class);
                System.out.println(note.hour() + ":00 " + m.getName());
                m.invoke(door);
            }
        }
    }
}`,
      steps: [
        { line: 15, say: 'Make a door. The notes in the class do nothing now. They just sit there.', vars: { door: 'Door' } },
        { line: 16, say: 'Ask the class Door for its method unlock. This gets a description of the method. It does not run it.', vars: { door: 'Door', unlock: 'method unlock' } },
        { line: 17, say: 'The same for repair.', vars: { door: 'Door', unlock: 'method unlock', repair: 'method repair' } },
        { line: 18, say: 'Go through the two methods. First unlock.', vars: { door: 'Door', m: 'method unlock' } },
        { line: 19, say: 'Does unlock have the note `@AtOpening`? Yes.', vars: { door: 'Door', m: 'method unlock' } },
        { line: 20, say: 'Get the note itself.', vars: { door: 'Door', m: 'method unlock', note: '@AtOpening(hour=9)' } },
        { line: 21, say: 'Read the value from the note and print it.', vars: { door: 'Door', m: 'method unlock', note: '@AtOpening(hour=9)' }, out: '9:00 unlock' },
        { line: 22, say: '`invoke` runs the method on our door.', vars: { door: 'Door', m: 'method unlock', note: '@AtOpening(hour=9)' }, out: 'Door is open' },
        { line: 18, say: 'Next method: repair.', vars: { door: 'Door', m: 'method repair' } },
        { line: 19, say: 'Does repair have the note? No. So it is skipped, and nobody hammers.', vars: { door: 'Door', m: 'method repair' } },
      ],
    },
    {
      kind: 'code',
      heading: 'Count the notes in any class',
      language: 'java',
      code: `import java.lang.annotation.*;
import java.lang.reflect.Method;

@Retention(RetentionPolicy.RUNTIME)
@interface Loud { }

class Band {
    @Loud public void drum() { }
    @Loud public void sing() { }
    public void rest() { }
}

static int countLoud(Class<?> type) {
    int count = 0;
    for (Method m : type.getDeclaredMethods()) {
        if (m.isAnnotationPresent(Loud.class)) {
            count++;
        }
    }
    return count;
}

System.out.println(countLoud(Band.class));   // 2`,
      caption: 'Class<?> means: the description of a class, and it does not matter which one. So you can hand over Band.class, or the class of somebody else.',
    },
    {
      kind: 'text',
      heading: 'Why this matters so much',
      body: 'Look at the program above once more. Nobody wrote `door.unlock()`. You put a note on a method, and a reader found it and ran it.\n\nBig Java tools work in this way. A test tool looks for methods with a test note and runs each one. [[Spring]], a popular toolkit for Java web applications, reads the notes on your classes and connects them for you.\n\nIt can look like magic. It is not. Behind every note is a reader: ordinary Java code, like the loop you just saw.',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'When a note seems to do nothing',
      body: 'Ask three questions:\n\n- Who should read this note? Is that reader running at all?\n- Is the note kept long enough? A program can only see RUNTIME notes.\n- Is the note on the right class or method?',
    },
    {
      kind: 'summary',
      points: [
        'An annotation is a note that starts with @. By itself it does nothing.',
        'Always ask: who reads it? The compiler, a tool, or a running program.',
        '@Override lets the compiler catch a wrong method name.',
        'You make your own note with @interface. Keep it with @Retention(RetentionPolicy.RUNTIME).',
        'A reader uses reflection to find notes and act on them.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Making your own annotation without `@Retention(RetentionPolicy.RUNTIME)`.', why: 'Java then keeps the note in the built file only. The running program sees no note, and there is no error.', fix: 'Add the line above your `@interface`.' },
    { mistake: 'Leaving out `@Override` because the code works without it.', why: 'It does work, until somebody misspells the name or changes the method above.', fix: 'Write it every time you replace a method.' },
    { mistake: 'Expecting a note to do the work itself.', why: 'A note on a method is only information. A sticker does not carry the parcel.', fix: 'Find its reader. If there is none, the note has no effect.' },
  ],
  realWorld: [
    'Test tools find your test methods by the note above them.',
    'Java itself marks old methods with @Deprecated for years before it removes them. So companies have time to change their code.',
    'In a web application, one short note can say which web address a method answers. A toolkit reads it when the application starts.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'parrot-notes',
      title: 'Warm-Up: Notes for a Parrot',
      brief: 'Put four notes on the methods of a class. The note @Reminder is ready-made, and Main reads it.',
      difficulty: 1,
      xp: 50,
      hints: [
        'A note goes on its own line, right above the method.',
        'With `@Override` above it, the compiler says that `cal` replaces nothing. The method in Bird is called `call`, with two times the letter l.',
        'For job 3: `@Reminder(day = "Monday")`.',
        'For job 4, leave the brackets out: `@Reminder`.',
      ],
      starter: [{
        name: 'Parrot.java',
        source: `public class Parrot extends Bird {

    // 1. This should replace the method call from Bird, but it has a wrong name.
    //    Put @Override above it, press Run and read the message.
    //    Then repair the name.
    public String cal() { return "Hello!"; }

    // 2. Nobody should use this method any more. Mark it with @Deprecated.
    public int oldAge() { return 3; }

    // 3. Put the note @Reminder above it, with the value "Monday" for day.
    public void cleanCage() { System.out.println("The cage is clean"); }

    // 4. Put the note @Reminder above this one too, without a value.
    public void fillWater() { System.out.println("The water is fresh"); }
}
`,
      }],
      solution: [{
        name: 'Parrot.java',
        source: `public class Parrot extends Bird {

    // 1. This should replace the method call from Bird, but it has a wrong name.
    //    Put @Override above it, press Run and read the message.
    //    Then repair the name.
    @Override
    public String call() { return "Hello!"; }

    // 2. Nobody should use this method any more. Mark it with @Deprecated.
    @Deprecated
    public int oldAge() { return 3; }

    // 3. Put the note @Reminder above it, with the value "Monday" for day.
    @Reminder(day = "Monday")
    public void cleanCage() { System.out.println("The cage is clean"); }

    // 4. Put the note @Reminder above this one too, without a value.
    @Reminder
    public void fillWater() { System.out.println("The water is fresh"); }
}
`,
      }],
      support: [
        { name: 'Bird.java', source: 'public class Bird {\n    public String call() { return "Tweet"; }\n}\n' },
        {
          name: 'Reminder.java',
          source: `import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

@Retention(RetentionPolicy.RUNTIME)
public @interface Reminder {
    String day() default "every day";
}
`,
        },
        {
          name: 'Main.java',
          source: `import java.lang.reflect.Method;

public class Main {
    public static void main(String[] args) {
        System.out.println("The parrot says: " + new Parrot().call());

        // The reader: it looks for methods with the note @Reminder.
        for (Method m : Parrot.class.getDeclaredMethods()) {
            if (m.isAnnotationPresent(Reminder.class)) {
                System.out.println(m.getName() + ": " + m.getAnnotation(Reminder.class).day());
            }
        }
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'The parrot says Hello! and not Tweet', assert: 'Check.same("Hello!", new Parrot().call())' },
        { id: 't2', description: 'The method call has the note @Override', assert: codeHas('Parrot.java', ['@OverridepublicStringcall()'], '@Override above the method call', 'no @Override right above it') },
        { id: 't3', description: 'oldAge has the note @Deprecated', assert: found('Parrot.class.getMethod("oldAge").isAnnotationPresent(Deprecated.class)', '@Deprecated above oldAge', 'no such note') },
        { id: 't4', description: 'cleanCage has a reminder for Monday', assert: '{ var note = Parrot.class.getMethod("cleanCage").getAnnotation(Reminder.class); return Check.same("Monday", note == null ? "(no @Reminder above cleanCage)" : note.day()); }' },
        { id: 't5', description: 'fillWater has a reminder with the default value', assert: '{ var note = Parrot.class.getMethod("fillWater").getAnnotation(Reminder.class); return Check.same("every day", note == null ? "(no @Reminder above fillWater)" : note.day()); }' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'chore-board',
      title: 'The Chore Board',
      brief: 'A family marks chores with a note. Finish the note, use it, and write the reader that adds up the minutes.',
      difficulty: 3,
      xp: 120,
      hints: [
        'Step 1: put `@Retention(RetentionPolicy.RUNTIME)` on the line above `public @interface Chore`.',
        'Step 2: a value with a default looks like this: `String who() default "anyone";`',
        'Step 4: go through `type.getDeclaredMethods()`. For each method, ask `isAnnotationPresent(Chore.class)`, then add `getAnnotation(Chore.class).minutes()`.',
        'Step 5 is the same loop, but add the minutes only when `who()` equals the name. Compare text with `equals`.',
      ],
      starter: [
        {
          name: 'Chore.java',
          source: `import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

// 1. Keep this note until the program runs.
public @interface Chore {
    int minutes();
    // 2. Add a second value: a String called who. Its default is "anyone".
}
`,
        },
        {
          name: 'House.java',
          source: `public class House {

    @Chore(minutes = 15)
    public void vacuum() { System.out.println("Vrrrm"); }

    // 3. Mark this as a chore of 5 minutes for "Mina".
    public void feedCat() { System.out.println("Meow"); }

    // Not a chore. It gets no note.
    public void watchFilm() { System.out.println("Popcorn"); }
}
`,
        },
        {
          name: 'Board.java',
          source: `import java.lang.reflect.Method;

public class Board {

    // 4. Add up the minutes of all methods in this class that have the note @Chore.
    public static int totalMinutes(Class<?> type) {
        return 0;
    }

    // 5. The same, but only for chores of this person.
    public static int minutesFor(Class<?> type, String who) {
        return 0;
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Chore.java',
          source: `import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

// 1. Keep this note until the program runs.
@Retention(RetentionPolicy.RUNTIME)
public @interface Chore {
    int minutes();
    // 2. Add a second value: a String called who. Its default is "anyone".
    String who() default "anyone";
}
`,
        },
        {
          name: 'House.java',
          source: `public class House {

    @Chore(minutes = 15)
    public void vacuum() { System.out.println("Vrrrm"); }

    // 3. Mark this as a chore of 5 minutes for "Mina".
    @Chore(minutes = 5, who = "Mina")
    public void feedCat() { System.out.println("Meow"); }

    // Not a chore. It gets no note.
    public void watchFilm() { System.out.println("Popcorn"); }
}
`,
        },
        {
          name: 'Board.java',
          source: `import java.lang.reflect.Method;

public class Board {

    // 4. Add up the minutes of all methods in this class that have the note @Chore.
    public static int totalMinutes(Class<?> type) {
        int total = 0;
        for (Method m : type.getDeclaredMethods()) {
            if (m.isAnnotationPresent(Chore.class)) {
                total += m.getAnnotation(Chore.class).minutes();
            }
        }
        return total;
    }

    // 5. The same, but only for chores of this person.
    public static int minutesFor(Class<?> type, String who) {
        int total = 0;
        for (Method m : type.getDeclaredMethods()) {
            Chore chore = m.getAnnotation(Chore.class);
            if (chore != null && chore.who().equals(who)) {
                total += chore.minutes();
            }
        }
        return total;
    }
}
`,
        },
      ],
      support: [{
        name: 'Main.java',
        source: `public class Main {
    public static void main(String[] args) {
        System.out.println("All chores: " + Board.totalMinutes(House.class) + " minutes");
        System.out.println("For Mina: " + Board.minutesFor(House.class, "Mina") + " minutes");
        System.out.println("For anyone: " + Board.minutesFor(House.class, "anyone") + " minutes");
    }
}
`,
      }],
      tests: [
        { id: 't1', description: 'A running program can see the note @Chore on vacuum', assert: found('House.class.getMethod("vacuum").isAnnotationPresent(Chore.class)', 'a note @Chore that a running program can see', 'a note that is gone when the program runs') },
        { id: 't2', description: 'The note has a value who, and its default is "anyone"', assert: '{ for (var m : Chore.class.getDeclaredMethods()) if (m.getName().equals("who")) return Check.same("anyone", m.getDefaultValue()); return Check.same("a value called who in Chore", "no such value"); }' },
        { id: 't3', description: 'feedCat is a chore of 5 minutes for Mina, and watchFilm has no note', assert: '{ var c = House.class.getMethod("feedCat").getAnnotation(Chore.class); if (c == null) return Check.same("a note @Chore above feedCat", "no note that a running program can see"); if (!Check.same(5, c.minutes())) return false; String who = "(no value called who)"; for (var m : Chore.class.getDeclaredMethods()) if (m.getName().equals("who")) who = String.valueOf(m.invoke(c)); return Check.same("Mina", who) && Check.same("no note above watchFilm", House.class.getMethod("watchFilm").getAnnotations().length == 0 ? "no note above watchFilm" : "a note above watchFilm"); }' },
        { id: 't4', description: 'totalMinutes adds the minutes of every method with the note, for any class', assert: '{ class Garden { @Chore(minutes = 30) public void mow() {} @Chore(minutes = 12) public void rake() {} public void nap() {} } class Empty { public void rest() {} } return Check.same(42, Board.totalMinutes(Garden.class)) && Check.same(0, Board.totalMinutes(Empty.class)); }' },
        { id: 't5', description: 'minutesFor adds only the chores of that person', assert: '{ class Garden { @Chore(minutes = 30, who = "Tom") public void mow() {} @Chore(minutes = 12, who = "Ada") public void rake() {} @Chore(minutes = 4, who = "Tom") public void sweep() {} public void nap() {} } return Check.same(34, Board.minutesFor(Garden.class, new String("Tom"))) && Check.same(0, Board.minutesFor(Garden.class, "Zoe")); }' },
        { id: 't6', description: 'The program prints 20 minutes in all, 5 for Mina and 15 for anyone', assert: 'Check.same("All chores: 20 minutes\\nFor Mina: 5 minutes\\nFor anyone: 15 minutes", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'java',
      id: 'museum-alarm',
      title: 'Bug Hunt: The Night Guard Does Nothing',
      brief: 'At night, a museum should run every method with the note @AtNight. Instead nothing runs, and its sign shows strange text. Find the three mistakes.',
      difficulty: 3,
      xp: 110,
      hints: [
        'Can a running program see the note at all? Look at AtNight.java and compare it with the lesson.',
        'Once the note is visible, look at the loop in Guard.java. It counts a method. Does it also run it?',
        'The sign shows something like Museum@1b6d. So Museum has no working `toString`. Put `@Override` above it and read what the compiler says.',
      ],
      starter: [
        {
          name: 'AtNight.java',
          source: `public @interface AtNight {
}
`,
        },
        {
          name: 'Museum.java',
          source: `public class Museum {

    @AtNight
    public void lockDoors() { System.out.println("Doors locked"); }

    public void sellTickets() { System.out.println("Ticket sold"); }

    // Used when somebody prints a museum.
    public String tostring() { return "City Museum"; }
}
`,
        },
        {
          name: 'Guard.java',
          source: `import java.lang.reflect.Method;

public class Guard {

    // Runs every method that has the note @AtNight. Gives back how many it ran.
    public static int startNight(Object place) throws Exception {
        int count = 0;
        for (Method m : place.getClass().getDeclaredMethods()) {
            if (m.isAnnotationPresent(AtNight.class)) {
                count++;
            }
        }
        return count;
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'AtNight.java',
          source: `import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;

@Retention(RetentionPolicy.RUNTIME)
public @interface AtNight {
}
`,
        },
        {
          name: 'Museum.java',
          source: `public class Museum {

    @AtNight
    public void lockDoors() { System.out.println("Doors locked"); }

    public void sellTickets() { System.out.println("Ticket sold"); }

    // Used when somebody prints a museum.
    @Override
    public String toString() { return "City Museum"; }
}
`,
        },
        {
          name: 'Guard.java',
          source: `import java.lang.reflect.Method;

public class Guard {

    // Runs every method that has the note @AtNight. Gives back how many it ran.
    public static int startNight(Object place) throws Exception {
        int count = 0;
        for (Method m : place.getClass().getDeclaredMethods()) {
            if (m.isAnnotationPresent(AtNight.class)) {
                m.invoke(place);
                count++;
            }
        }
        return count;
    }
}
`,
        },
      ],
      support: [{
        name: 'Main.java',
        source: `public class Main {
    public static void main(String[] args) throws Exception {
        Museum museum = new Museum();
        System.out.println("Welcome to " + museum);
        int done = Guard.startNight(museum);
        System.out.println("Night jobs done: " + done);
    }
}
`,
      }],
      tests: [
        { id: 't1', description: 'A running program can see the note @AtNight', assert: found('Museum.class.getMethod("lockDoors").isAnnotationPresent(AtNight.class)', 'a note @AtNight that a running program can see', 'a note that is gone when the program runs') },
        { id: 't2', description: 'The guard runs the methods with the note, and only those', assert: '{ class Shop { @AtNight public void a() { System.out.println("lights off"); } public void b() { System.out.println("open"); } } String s = Check.prints(() -> Guard.startNight(new Shop())); return Check.same("the method with the note ran", s.contains("lights off") ? "the method with the note ran" : "it did not run") && Check.same("the method without a note did not run", s.contains("open") ? "it ran too" : "the method without a note did not run"); }' },
        { id: 't3', description: 'The guard counts the methods it ran', assert: '{ class Shop { @AtNight public void a() {} @AtNight public void b() {} public void c() {} } return Check.same(2, Guard.startNight(new Shop())); }' },
        { id: 't4', description: 'Printing a museum shows City Museum', assert: 'Check.same("City Museum", new Museum().toString())' },
        { id: 't5', description: 'The whole program prints three lines: the welcome, the locked doors and one job done', assert: 'Check.same("Welcome to City Museum\\nDoors locked\\nNight jobs done: 1", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were three mistakes, and Java reported none of them:\n\n- `@AtNight` had no `@Retention(RetentionPolicy.RUNTIME)`. The running program could not see the note.\n- The guard counted the methods with the note but never ran them. `m.invoke(place)` was missing.\n- `tostring` with a small s is a new method, not a replacement. With `@Override` above it, the compiler finds this at once.\n\nA note that nobody reads fails quietly. So check the reader first.',
    },
    {
      kind: 'match',
      id: 'who-reads',
      title: 'Who Reads It?',
      brief: 'Drop each note on the one who reads it.',
      difficulty: 2,
      xp: 60,
      hints: ['The ready-made notes in this lesson are for the compiler.', 'Without RUNTIME, a running program sees nothing.'],
      targets: [
        { id: 'compiler', label: 'The compiler', detail: 'While your code is being built' },
        { id: 'program', label: 'A running program', detail: 'It uses reflection' },
        { id: 'nobody', label: 'Nobody', detail: 'The note has no effect' },
      ],
      cards: [
        { id: 'c1', label: '@Override above toString', targetId: 'compiler', wrongFeedback: 'The compiler checks that there really is a method to replace.' },
        { id: 'c2', label: '@SuppressWarnings("removal")', targetId: 'compiler', wrongFeedback: 'It tells the compiler to be quiet about something.' },
        { id: 'c3', label: 'Your own RUNTIME note, and a loop with isAnnotationPresent', targetId: 'program', wrongFeedback: 'The note is kept until the program runs, and the loop looks for it.' },
        { id: 'c4', label: 'Your own note, and no code that looks for it', targetId: 'nobody', wrongFeedback: 'The compiler only checks that it is spelled correctly. Nobody acts on it.' },
        { id: 'c5', label: 'A test note that a test tool looks for when it runs', targetId: 'program', wrongFeedback: 'The test tool is a running program, and it finds your methods by their notes.' },
        { id: 'c6', label: '@FunctionalInterface', targetId: 'compiler', wrongFeedback: 'The compiler checks that the interface has exactly one method to write.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Notes and Readers',
      brief: 'Decide what each note does, and who acts on it.',
      difficulty: 3,
      xp: 90,
      hints: ['A note by itself does nothing.', 'Ask who reads it, and when.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `import java.lang.annotation.*;

@Retention(RetentionPolicy.RUNTIME)
@interface Loud { }

class Dog {
    @Loud
    public void bark() { System.out.print("Woof"); }
    public void sleep() { System.out.print("Zzz"); }
}

public class Main {
    public static void main(String[] args) {
        Dog dog = new Dog();
        dog.sleep();
        dog.bark();
    }
}`,
          accept: ['ZzzWoof'], explanation: 'Nobody reads `@Loud` here, so it changes nothing. The two methods run in the order in which main calls them.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `import java.lang.annotation.*;
import java.lang.reflect.Method;

@Retention(RetentionPolicy.RUNTIME)
@interface Price { int euros() default 5; }

class Menu {
    @Price(euros = 7) public void soup() { }
    @Price public void salad() { }
    public void water() { }
}

public class Main {
    public static void main(String[] args) {
        int sum = 0;
        for (Method m : Menu.class.getDeclaredMethods()) {
            if (m.isAnnotationPresent(Price.class)) sum += m.getAnnotation(Price.class).euros();
        }
        System.out.println(sum);
    }
}`,
          accept: ['12'], explanation: 'soup gives 7. salad gives no value, so the default 5 counts. water has no note.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading', prompt: 'What happens with this class?', codeLanguage: 'java',
          code: `class Cat {
    @Override
    public String toSting() { return "Tom"; }
}`,
          options: [
            { id: 'a', text: 'It builds, and printing a cat shows Tom', feedback: 'Look closely at the name of the method.' },
            { id: 'b', text: 'It builds, and the note is ignored', feedback: 'The compiler never ignores `@Override`. It checks it.' },
            { id: 'c', text: 'It does not build, because there is no toSting to replace' },
          ],
          correct: ['c'], explanation: 'The method should be called toString. The note helps the compiler find the slip.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'You made a note `@Daily` and a program that looks for it. The program runs, but finds no notes. What is the most likely reason?',
          options: [
            { id: 'a', text: 'Your own notes work only in big tools', feedback: 'Your own code can read your own notes. You did that in this lesson.' },
            { id: 'b', text: '`@Daily` is missing `@Retention(RetentionPolicy.RUNTIME)`' },
            { id: 'c', text: 'The methods with the note must be called main', feedback: 'A note can sit on any method.' },
          ],
          correct: ['b'], explanation: 'Without it, the note is not kept until the program runs.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'What does `@SuppressWarnings` do?',
          options: [
            { id: 'a', text: 'It fixes the problem the compiler found', feedback: 'The code stays exactly as it is.' },
            { id: 'b', text: 'It makes the program run faster', feedback: 'It has no effect on the running program.' },
            { id: 'c', text: 'It hides errors, so that wrong code builds', feedback: 'Errors always stay. It works only for warnings.' },
            { id: 'd', text: 'It asks the compiler not to show some warnings' },
          ],
          correct: ['d'], explanation: 'It only makes the compiler quiet. Use it when you have checked the code yourself.',
        },
        {
          id: 'q6', type: 'choice', style: 'concept', prompt: 'A toolkit runs your method because it has a certain note. How does that work?',
          options: [
            { id: 'a', text: 'Code in the toolkit looks for the note and then runs your method' },
            { id: 'b', text: 'The note itself runs the method', feedback: 'A note is only information. It cannot do anything.' },
            { id: 'c', text: 'The compiler runs the method while it builds', feedback: 'The compiler builds your code. It does not run your methods.' },
          ],
          correct: ['a'], explanation: 'There is always a reader. In the lesson it was a loop with `isAnnotationPresent` and `invoke`.',
        },
      ],
    },
  ],
  masteryRequires: ['chore-board', 'quiz'],
};

/* ================================================================== */
/* java.maven                                                           */
/* ================================================================== */

const maven: Lesson = {
  estimatedMinutes: 70,
  objectives: [
    { id: 'o1', text: 'Put classes into packages, and use a class from another package.' },
    { id: 'o2', text: 'Find your way in the folders of a Maven project.' },
    { id: 'o3', text: 'Read a small pom.xml and say what each part is for.' },
    { id: 'o4', text: 'Explain where a dependency comes from.' },
    { id: 'o5', text: 'Choose between mvn compile, mvn test and mvn package.' },
  ],
  newTerms: [
    { term: 'package', plain: 'A folder for classes that belong together. Its name is part of the full name of each class.' },
    { term: 'Maven', plain: 'A free tool that builds a Java project and downloads the code of others that it uses.' },
    { term: 'XML', plain: 'A text format in which every piece sits between two tags, such as `<name>Ada</name>`.' },
    { term: 'pom.xml', plain: 'The file that describes your project to Maven.', concept: 'maven' },
    { term: 'dependency', plain: 'Code written by somebody else that your project needs.' },
    { term: 'Maven Central', plain: 'A public website with millions of ready-made Java libraries. Maven downloads from there.', concept: 'maven' },
    { term: 'JAR', plain: 'One file with all the built classes of a project inside. It is really a zip file.', concept: 'jar' },
    { term: 'Maven wrapper', plain: 'A small script in the project, called mvnw, that fetches the right Maven by itself.', concept: 'maven' },
    { term: 'JUnit', plain: 'The library most Java projects use for tests. The next lesson is about it.', concept: 'junit' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Building a house',
      intro: 'You do not carry every brick yourself. You have a plan, a builder who reads it, and a store that delivers the parts.',
      pairs: [
        { icon: '📐', everyday: 'The plan on the table', idea: '[[pom.xml]]: what the project is called and what it needs' },
        { icon: '👷', everyday: 'The builder who reads the plan', idea: '[[Maven]]: it does the building, in a fixed order' },
        { icon: '🏬', everyday: 'The store that delivers doors and windows', idea: '[[Maven Central]]: ready-made code to download' },
        { icon: '🚪', everyday: 'The rooms, each with a sign on the door', idea: 'A [[package]]: classes that belong together' },
        { icon: '🔑', everyday: 'The key to the finished house', idea: 'The [[JAR]]: one file you can hand over' },
      ],
      limits: 'A house is built once. Maven builds your project again after every change, in a few seconds.',
    },
    {
      kind: 'text',
      heading: 'Packages: rooms for your classes',
      body: 'Ten classes in one folder are fine. Two hundred are not. So Java projects sort classes into [[package|packages]].\n\nA package is a folder with a name. The first line of each file says which package it is in:\n\n- the file `shop/stock/Item.java` starts with `package shop.stock;`\n- the file `shop/Main.java` starts with `package shop;`\n\nThe folders and the name must match. Each dot in the name is one step deeper into the folders. Package names use small letters.\n\nCompanies often start with their web address backwards, such as `com.example.shop`. That way no two companies use the same name.',
    },
    {
      kind: 'code',
      heading: 'Two files in two packages',
      language: 'java',
      code: `// ---- File: shop/stock/Item.java ----
package shop.stock;

public record Item(String name, double price) {}

// ---- File: shop/Main.java ----
package shop;

import shop.stock.Item;      // the full name: package, dot, class

public class Main {
    public static void main(String[] args) {
        Item tea = new Item("tea", 3.5);
        System.out.println(tea.name());
    }
}`,
      caption: 'These are two files. Pasted together into one file, this does not build. Main needs the import because Item is in another package.',
    },
    {
      kind: 'trace',
      heading: 'Every class has a full name',
      intro: '`getClass().getName()` asks an object for the full name of its class. Watch what stands before the last dot.',
      language: 'java',
      code: `package shop;

import java.util.ArrayList;

class Basket { }

public class Main {
    public static void main(String[] args) {
        Basket basket = new Basket();
        System.out.println(basket.getClass().getName());
        ArrayList<String> notes = new ArrayList<>();
        System.out.println(notes.getClass().getName());
        System.out.println("tea".getClass().getName());
    }
}`,
      steps: [
        { line: 1, say: 'This file is in the package shop. That counts for both classes in it.' },
        { line: 3, say: 'ArrayList is in the package java.util. The import lets us use its short name.' },
        { line: 9, say: 'Basket is in the same package as Main, so it needs no import.', vars: { basket: 'Basket' } },
        { line: 10, say: 'The full name of our class is the package, a dot and the class name.', vars: { basket: 'Basket' }, out: 'shop.Basket' },
        { line: 11, say: 'Make a list. Without the import, you would write `java.util.ArrayList` in full here.', vars: { basket: 'Basket', notes: '[]' } },
        { line: 12, say: 'So `java.util` is a package like yours. Somebody at Java made that folder.', vars: { basket: 'Basket', notes: '[]' }, out: 'java.util.ArrayList' },
        { line: 13, say: 'String is in java.lang. Java imports that package for you in every file.', vars: { basket: 'Basket', notes: '[]' }, out: 'java.lang.String' },
      ],
    },
    {
      kind: 'text',
      heading: 'Who may use a class?',
      body: 'The word `public` says that code in every package may use something. It works for classes, records, methods and constructors.\n\nLeave the word out, and only code in the **same package** can use it. This is called package-private. It is useful for helpers that nobody else should touch.\n\nSo there are now three levels to know: `private` for one class, no word for one package, and `public` for everybody.',
    },
    {
      kind: 'steps',
      heading: 'Three messages about packages',
      steps: [
        { title: '`package shop.stocks does not exist`', detail: 'An import names a package that Java cannot find. Compare it letter by letter with the folder and with the `package` line of the other file.' },
        { title: '`cannot find symbol ... class Item`', detail: 'Java does not know the short name Item here. Mostly the import is missing.' },
        { title: '`count() is not public in Shelf; cannot be accessed from outside package`', detail: 'Java found the method, but it is only for its own package. Write `public` in front of it if everybody may use it.' },
      ],
    },
    {
      kind: 'text',
      heading: 'Why a tool like Maven?',
      body: 'With one file, `javac Main.java` is enough. A real project has hundreds of files, and it uses code from other people.\n\n[[Maven]] does three jobs for you:\n\n- it finds and builds all your files;\n- it downloads the code of others that you need;\n- it runs your tests and packs the result into one file.\n\nMany teams use Maven. Others use a tool called Gradle, which does the same jobs and has other files. When you know one, the other is easy to learn.',
    },
    {
      kind: 'code',
      heading: 'The folders of a Maven project',
      language: 'text',
      code: `shop/
  pom.xml                           the plan
  mvnw  mvnw.cmd  .mvn/             the Maven wrapper
  src/
    main/
      java/shop/Main.java           your program
      java/shop/stock/Item.java
      resources/                    other files, such as pictures or settings
    test/
      java/shop/stock/ItemTest.java your tests
  target/                           what Maven makes`,
      caption: 'Nearly every Maven project looks like this. In a project you have never seen, you know at once where the code is. The packages start below `src/main/java`.',
    },
    {
      kind: 'code',
      heading: 'How to read XML',
      language: 'html',
      code: `<book>
  <title>Dune</title>
  <pages>412</pages>
</book>`,
      caption: 'This is [[XML]]. Each piece starts with a tag such as `<title>` and ends with the same tag and a slash. A piece can hold other pieces: title and pages belong to book.',
    },
    {
      kind: 'code',
      heading: 'A complete pom.xml',
      language: 'html',
      code: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>

  <groupId>com.example</groupId>
  <artifactId>shop</artifactId>
  <version>1.0.0</version>

  <properties>
    <maven.compiler.release>25</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>6.1.3</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>`,
      caption: 'It is longer than the book, but it works in the same way. The next part goes through it. An editor usually writes most of it for you.',
    },
    {
      kind: 'steps',
      heading: 'The plan, part by part',
      steps: [
        { title: '`project` and `modelVersion`', detail: 'The frame around everything. Copy these lines as they are.' },
        { title: '`groupId`, `artifactId` and `version`', detail: 'The full address of your project: who made it, what it is called, and which version it is. No other project has the same three.' },
        { title: '`properties`', detail: 'Settings. Here: build for Java 25, and read the files as UTF-8 text, so that é and ü stay right.' },
        { title: '`dependencies`', detail: 'The code of others that you need. Each [[dependency]] is named by the same three parts. This one is [[JUnit]], a library for tests.' },
        { title: '`scope`', detail: 'When it is needed. `test` means: only for the tests. It is not part of the finished program.' },
      ],
    },
    {
      kind: 'sequence',
      heading: 'Where does the code of others come from?',
      intro: 'You start Maven for the first time in a new project. Follow what it does to find JUnit.',
      lanes: [
        { id: 'you', label: 'You', icon: '🧑', sub: 'in the terminal' },
        { id: 'maven', label: 'Maven', icon: '👷', sub: 'on your computer' },
        { id: 'local', label: 'Folder .m2', icon: '📁', sub: 'on your computer' },
        { id: 'central', label: 'Maven Central', icon: '🏬', sub: 'on the internet' },
      ],
      steps: [
        { from: 'you', to: 'maven', label: 'mvn test', note: 'You ask Maven to build the project and run its tests.' },
        { from: 'maven', label: 'read pom.xml', note: 'Maven reads the plan. It says: this project needs junit-jupiter 6.1.3.' },
        { from: 'maven', to: 'local', label: 'Is it here?', note: 'First Maven looks in the folder .m2 in your home folder. Everything it ever downloaded is there.' },
        { from: 'local', to: 'maven', label: 'No', note: 'This is the first time, so the folder does not have it.', tone: 'bad' },
        { from: 'maven', to: 'central', label: 'junit-jupiter 6.1.3?', note: 'Now Maven asks Maven Central. It also asks for the libraries that JUnit itself needs.' },
        { from: 'central', to: 'maven', label: 'JAR files', note: 'The library arrives as JAR files: built classes, ready to use.', tone: 'good' },
        { from: 'maven', to: 'local', label: 'keep them', note: 'Maven stores them. The next build finds them here, even without the internet.' },
        { from: 'maven', to: 'you', label: 'BUILD SUCCESS', note: 'Then Maven builds your code, runs the tests and tells you how it went.', tone: 'good' },
      ],
    },
    {
      kind: 'pipeline',
      heading: 'One command does all the steps before it',
      intro: 'Maven works in a fixed order. When you ask for a later step, the earlier ones run too.',
      stages: [
        { name: 'mvn compile', detail: 'Builds the code in src/main/java. Use it to see whether everything fits together.', view: 'target/classes/\n  shop/Main.class' },
        { name: 'mvn test', detail: 'Does the same, then builds the code in src/test/java and runs the tests. A failing test stops the build.', view: 'Tests run: 6, Failures: 0' },
        { name: 'mvn package', detail: 'Does all of that, then packs your built classes into one JAR.', view: 'target/shop-1.0.0.jar' },
        { name: 'Run the JAR', detail: 'You tell Java which JAR to look in, and the full name of the class with the main method.', view: 'java -cp target/shop-1.0.0.jar shop.Main' },
      ],
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Nothing in target is yours',
      body: 'Maven makes everything in the folder `target`. `mvn clean` deletes the whole folder.\n\nSo never write code there, and leave it out when you share your project. You can always build it again.',
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'No Maven on your computer?',
      body: 'Many projects bring their own: the [[Maven wrapper]]. It is a small script called mvnw. It downloads the Maven version that the project wants.\n\nIn the project folder, type `./mvnw test` on a Mac, or `.\\mvnw.cmd test` in PowerShell on Windows. So everybody in a team uses the same version.\n\nIntelliJ IDEA also has a Maven inside. There you need nothing else.',
    },
    {
      kind: 'steps',
      heading: 'Try it on your computer',
      steps: [
        { title: 'Make a project in IntelliJ IDEA', detail: 'Choose New Project, then Java. Pick Maven as the build system and 25 as the JDK. Open "Advanced settings" to fill in the groupId and artifactId.' },
        { title: 'Or in VS Code', detail: 'Install the "Extension Pack for Java". Press F1, type "Java: Create Java Project" and choose Maven. Then pick the simple "quickstart" example.' },
        { title: 'Look around', detail: 'Find pom.xml and the folder src/main/java. Compare them with this lesson. If `maven.compiler.release` has another number, set it to 25.' },
        { title: 'Add the JUnit lines', detail: 'Copy the `dependencies` part into your pom.xml. If there is already such a part, change it. IntelliJ shows a small Maven button in the editor. Click it to load the change.' },
        { title: 'Build it', detail: 'In IntelliJ, open the Maven panel on the right, then Lifecycle, and double-click package. In a terminal, use `mvn package`. Now look into target.' },
        { title: 'Open a project of somebody else', detail: 'In both editors, open the folder that has the pom.xml in it. The editor reads it and sets everything up.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'A package is a folder for classes. Its name is on the first line of each file.',
        'To use a public class from another package, import it by its full name.',
        'Maven reads pom.xml, downloads what the project needs and builds everything in a fixed order.',
        'Your program goes in src/main/java, your tests in src/test/java, and the result in target.',
        'mvn package builds, tests and packs your project into a JAR.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Moving a file to another folder and leaving the package line as it was.', why: 'The folder and the package line then say two different things. Editors mark this as a mistake, and other files look for the class in the wrong place.', fix: 'Change the first line too. Or let your editor move the file: it changes both.' },
    { mistake: 'Putting tests in src/main/java.', why: 'JUnit has the scope test, so it is not there for your main code. The build stops with "package org.junit.jupiter.api does not exist".', fix: 'Move the test to src/test/java, into the same package.' },
    { mistake: 'Typing `mvn` in the wrong folder.', why: 'Maven looks for pom.xml in the folder where you are. If there is none, it stops.', fix: 'Go to the folder that has the pom.xml in it, and try again.' },
  ],
  realWorld: [
    'When you join a Java team, your first command is often `./mvnw package`. If it works, your computer is ready.',
    'A bank can have hundreds of Maven projects. All of them have the same folders, so people can move between teams.',
    'When a library has a security problem, a team often changes one version number in pom.xml and builds again.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'cellar-lamp',
      title: 'Warm-Up: The Lamp in the Cellar',
      brief: 'The class Lamp is in the folder house/cellar, and Main is in the folder house. Connect the two with four short lines.',
      difficulty: 1,
      xp: 50,
      hints: [
        'Each folder is one part of the name, with a dot in between: `package house.cellar;`.',
        'For job 2, write `public` in front of `class Lamp`.',
        'An import has the package, a dot and the class: `import house.cellar.Lamp;`.',
        'For job 4: `System.out.println(new Lamp().light());`.',
      ],
      mainClass: 'house.Main',
      starter: [
        {
          name: 'house/cellar/Lamp.java',
          source: `// 1. Say which package this file is in. Look at its folder.

// 2. Make the class public, so that other packages can use it.
class Lamp {
    public String light() { return "The cellar is bright"; }
}
`,
        },
        {
          name: 'house/Main.java',
          source: `package house;

// 3. Import the class Lamp by its full name.

public class Main {
    public static void main(String[] args) {
        System.out.println("You open the cellar door");

        // 4. Make a new Lamp, and print what its method light() gives back.
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'house/cellar/Lamp.java',
          source: `// 1. Say which package this file is in. Look at its folder.
package house.cellar;

// 2. Make the class public, so that other packages can use it.
public class Lamp {
    public String light() { return "The cellar is bright"; }
}
`,
        },
        {
          name: 'house/Main.java',
          source: `package house;

// 3. Import the class Lamp by its full name.
import house.cellar.Lamp;

public class Main {
    public static void main(String[] args) {
        System.out.println("You open the cellar door");

        // 4. Make a new Lamp, and print what its method light() gives back.
        System.out.println(new Lamp().light());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'Lamp.java says that it is in the package house.cellar', assert: codeHas('house/cellar/Lamp.java', ['packagehouse.cellar;'], 'package house.cellar;', 'no such line') },
        { id: 't2', description: 'The class Lamp is public', assert: codeHas('house/cellar/Lamp.java', ['publicclassLamp', 'publicfinalclassLamp'], 'public class Lamp', 'a class Lamp without public') },
        { id: 't3', description: 'Main imports Lamp', assert: codeHas('house/Main.java', ['importhouse.cellar.Lamp;', 'importhouse.cellar.*;'], 'import house.cellar.Lamp;', 'no such line') },
        { id: 't4', description: 'The program prints that the cellar is bright', assert: 'Check.same("The cellar is bright", Check.run("house.Main").lines().filter(l -> l.contains("bright")).findFirst().orElse("(no such line)"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'flower-shop',
      title: 'A Till for the Flower Shop',
      brief: 'The flower shop has a package for its stock. Give it a second package for payments, and use it from Main.',
      difficulty: 3,
      xp: 110,
      hints: [
        'The file is in the folder flowers/pay, so its first line of code is `package flowers.pay;`. Imports come after it.',
        'You need two imports in Till.java: `flowers.stock.Flower` and `java.util.List`.',
        'Main is in another package. So both the class Till and its method total must be `public`.',
        'In Main.java, add `import flowers.pay.Till;` below the other imports. Then print `"To pay: " + Till.total(flowers)`.',
      ],
      mainClass: 'flowers.Main',
      starter: [
        {
          name: 'flowers/pay/Till.java',
          source: `// 1. Say which package this file is in. Look at its folder.

// 2. Import the class Flower (see its file) and List.

// 3. Make this class public.
class Till {

    // 4. Write a public static method total. It takes a List of Flower
    //    and gives back the price of all flowers together, as a double.
    //    With 10 flowers or more, the customer pays 10% less.

}
`,
        },
        {
          name: 'flowers/Main.java',
          source: `package flowers;

import flowers.stock.Flower;
import java.util.List;

// 5. Import your class Till.

public class Main {
    public static void main(String[] args) {
        List<Flower> flowers = List.of(
            new Flower("rose", 3.0), new Flower("tulip", 1.5), new Flower("lily", 4.0));
        System.out.println("Flowers: " + flowers.size());

        // 6. Print "To pay: " and the total of these flowers.
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'flowers/pay/Till.java',
          source: `// 1. Say which package this file is in. Look at its folder.
package flowers.pay;

// 2. Import the class Flower (see its file) and List.
import flowers.stock.Flower;
import java.util.List;

// 3. Make this class public.
public class Till {

    // 4. Write a public static method total. It takes a List of Flower
    //    and gives back the price of all flowers together, as a double.
    //    With 10 flowers or more, the customer pays 10% less.
    public static double total(List<Flower> flowers) {
        double sum = 0;
        for (Flower flower : flowers) {
            sum += flower.price();
        }
        if (flowers.size() >= 10) {
            sum = sum * 0.9;
        }
        return sum;
    }
}
`,
        },
        {
          name: 'flowers/Main.java',
          source: `package flowers;

import flowers.stock.Flower;
import java.util.List;

// 5. Import your class Till.
import flowers.pay.Till;

public class Main {
    public static void main(String[] args) {
        List<Flower> flowers = List.of(
            new Flower("rose", 3.0), new Flower("tulip", 1.5), new Flower("lily", 4.0));
        System.out.println("Flowers: " + flowers.size());

        // 6. Print "To pay: " and the total of these flowers.
        System.out.println("To pay: " + Till.total(flowers));
    }
}
`,
        },
      ],
      support: [{
        name: 'flowers/stock/Flower.java',
        source: `package flowers.stock;

public record Flower(String name, double price) {}
`,
      }],
      tests: [
        { id: 't1', description: 'Till is a public class in the package flowers.pay', assert: `${codeHas('flowers/pay/Till.java', ['packageflowers.pay;'], 'package flowers.pay;', 'no such line')} && ${codeHas('flowers/pay/Till.java', ['publicclassTill', 'publicfinalclassTill'], 'public class Till', 'a class Till without public')}` },
        { id: 't2', description: 'total adds the prices of the flowers', assert: 'Check.same(6.5, flowers.pay.Till.total(List.of(new flowers.stock.Flower("iris", 2.5), new flowers.stock.Flower("daisy", 4.0))))' },
        { id: 't3', description: 'With exactly 10 flowers, the customer pays 10% less', assert: 'Check.same(18.0, flowers.pay.Till.total(Collections.nCopies(10, new flowers.stock.Flower("iris", 2.0))))' },
        { id: 't4', description: 'With 9 flowers, the customer pays the full price', assert: 'Check.same(18.0, flowers.pay.Till.total(Collections.nCopies(9, new flowers.stock.Flower("iris", 2.0))))' },
        { id: 't5', description: 'The program prints the number of flowers and then To pay: 8.5', assert: 'Check.same("Flowers: 3\\nTo pay: 8.5", Check.run("flowers.Main"))' },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'java',
      id: 'zoo-packages',
      title: 'Bug Hunt: The Zoo Does Not Build',
      brief: 'Somebody sorted the classes of a zoo into packages and was in a hurry. Now nothing builds. Read the messages and fix the three mistakes.',
      difficulty: 3,
      xp: 100,
      hints: [
        'Compare the first line of each file with its folder. One of them has a letter too many.',
        '"cannot find symbol ... class Animal" often means that an import is missing.',
        '"is not public" means that the method can only be used in its own package.',
      ],
      mainClass: 'zoo.Main',
      starter: [
        {
          name: 'zoo/food/Kitchen.java',
          source: `package zoo.foods;

import zoo.animals.Animal;

public class Kitchen {

    // One kilo of food for every 20 kilos of animal, and at least one kilo.
    static int portion(Animal animal) {
        return Math.max(1, animal.weight() / 20);
    }
}
`,
        },
        {
          name: 'zoo/Main.java',
          source: `package zoo;

import zoo.food.Kitchen;

public class Main {
    public static void main(String[] args) {
        Animal lion = new Animal("lion", 180);
        Animal duck = new Animal("duck", 2);
        System.out.println(lion.name() + ": " + Kitchen.portion(lion) + " kg");
        System.out.println(duck.name() + ": " + Kitchen.portion(duck) + " kg");
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'zoo/food/Kitchen.java',
          source: `package zoo.food;

import zoo.animals.Animal;

public class Kitchen {

    // One kilo of food for every 20 kilos of animal, and at least one kilo.
    public static int portion(Animal animal) {
        return Math.max(1, animal.weight() / 20);
    }
}
`,
        },
        {
          name: 'zoo/Main.java',
          source: `package zoo;

import zoo.animals.Animal;
import zoo.food.Kitchen;

public class Main {
    public static void main(String[] args) {
        Animal lion = new Animal("lion", 180);
        Animal duck = new Animal("duck", 2);
        System.out.println(lion.name() + ": " + Kitchen.portion(lion) + " kg");
        System.out.println(duck.name() + ": " + Kitchen.portion(duck) + " kg");
    }
}
`,
        },
      ],
      support: [{
        name: 'zoo/animals/Animal.java',
        source: `package zoo.animals;

public record Animal(String name, int weight) {}
`,
      }],
      tests: [
        { id: 't1', description: 'The program builds and prints the food for the lion and the duck', assert: 'Check.same("lion: 9 kg\\nduck: 1 kg", Check.run("zoo.Main"))' },
        { id: 't2', description: 'Kitchen is in the package zoo.food, like its folder', assert: codeHas('zoo/food/Kitchen.java', ['packagezoo.food;'], 'package zoo.food;', 'another package line') },
        { id: 't3', description: 'Code in every package can use portion', assert: 'Check.same(5, zoo.food.Kitchen.portion(new zoo.animals.Animal("wolf", 100)))' },
        { id: 't4', description: 'The class Animal is still in one place only: zoo.animals', assert: found('!Check.source("zoo/Main.java").contains("record") && !Check.source("zoo/food/Kitchen.java").contains("record")', 'one Animal, in zoo.animals', 'a second record in another file') },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'There were three mistakes:\n\n- Kitchen.java said `package zoo.foods;`, but it is in the folder zoo/food. So Main could not find the package zoo.food.\n- Main used Animal without an import. Only classes from the same package need none.\n- `portion` had no `public`. Without the word, only code in zoo.food can use it.\n\nThe last message appeared only after the first two were fixed. That is normal: fix one, build again, read again.',
    },
    {
      kind: 'match',
      id: 'where-is-it',
      title: 'Where Does It Live?',
      brief: 'You open a Maven project. Drop each thing on the place where you find it.',
      difficulty: 2,
      xp: 60,
      hints: ['Everything Maven makes is in one folder.', 'Tests have their own folder next to main.'],
      targets: [
        { id: 'main', label: 'src/main/java', detail: 'Your program' },
        { id: 'test', label: 'src/test/java', detail: 'Your tests' },
        { id: 'pom', label: 'pom.xml', detail: 'The plan' },
        { id: 'target', label: 'target', detail: 'What Maven makes' },
      ],
      cards: [
        { id: 'c1', label: 'The class with the main method', targetId: 'main', wrongFeedback: 'It is part of your program, so it is in src/main/java.' },
        { id: 'c2', label: 'ItemTest.java', targetId: 'test', wrongFeedback: 'Tests are kept apart from the program.' },
        { id: 'c3', label: 'The version of JUnit', targetId: 'pom', wrongFeedback: 'What the project needs is written in the plan.' },
        { id: 'c4', label: 'shop-1.0.0.jar', targetId: 'target', wrongFeedback: 'Maven makes the JAR, so it goes into Maven\'s own folder.' },
        { id: 'c5', label: 'Item.class, the built form of Item.java', targetId: 'target', wrongFeedback: 'Built files are made by Maven. You never write them yourself.' },
        { id: 'c6', label: 'Which Java the project is built for', targetId: 'pom', wrongFeedback: 'This is a setting: `maven.compiler.release` in the plan.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Packages and Builds',
      brief: 'Find your way in a project, and predict what Maven does.',
      difficulty: 2,
      xp: 90,
      hints: ['A package name follows the folders.', 'A later Maven step runs all the earlier ones.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'fill-gap', prompt: 'A file is at src/main/java/cinema/tickets/Seat.java. What is its package? Type only the name.', codeLanguage: 'java',
          code: 'package ____;', accept: ['cinema.tickets'], explanation: 'The packages start below src/main/java. Each folder becomes one part of the name, with dots between them.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `package garden;

class Rake { }

public class Main {
    public static void main(String[] args) {
        Object tool = new Rake();
        System.out.println(tool.getClass().getName());
    }
}`,
          accept: ['garden.Rake'], explanation: 'The full name of a class is its package, a dot and its own name.',
        },
        {
          id: 'q3', type: 'choice', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `package garden;

public class Main {
    static int beds = 2;

    static void dig() { beds = beds * 3; }

    public static void main(String[] args) {
        garden.Main.dig();
        dig();
        System.out.println(garden.Main.beds);
    }
}`,
          options: [
            { id: 'a', text: 'It does not build, because a full name works only in an import', feedback: 'You may write the full name of a class anywhere.' },
            { id: 'b', text: '6', feedback: 'dig runs twice: once by its full name and once by its short name.' },
            { id: 'c', text: '18' },
          ],
          correct: ['c'], explanation: 'The full name and the short name mean the same class. So beds goes from 2 to 6 to 18.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'You type `mvn package`, and one test fails. What do you get?',
          options: [
            { id: 'a', text: 'A JAR with a warning inside', feedback: 'Maven does not pack a program that fails its tests.' },
            { id: 'b', text: 'No new JAR: the build stops at the tests' },
            { id: 'c', text: 'A JAR, because package does not run tests', feedback: 'It does. A later step runs all the steps before it.' },
          ],
          correct: ['b'], explanation: 'The tests come before the packing. A failing test stops the build.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'Your pom.xml names a library that you never downloaded. What does Maven do?',
          options: [
            { id: 'a', text: 'It downloads it from Maven Central and keeps it for next time' },
            { id: 'b', text: 'It stops until you download the library yourself', feedback: 'Downloading is one of the jobs that Maven does for you.' },
            { id: 'c', text: 'It copies it into src/main/java', feedback: 'That folder is for your own code. Libraries are kept in the folder .m2.' },
          ],
          correct: ['a'], explanation: 'First Maven looks in the folder .m2 on your computer. If the library is not there, it downloads it.',
        },
        {
          id: 'q6', type: 'choice', style: 'code-reading', prompt: 'This class is in the package shop.stock. Which code can use its method count?', codeLanguage: 'java',
          code: `package shop.stock;

public class Shelf {
    int count() { return 12; }
}`,
          options: [
            { id: 'a', text: 'All code, because the class is public', feedback: 'The method has its own rule. It does not say public.' },
            { id: 'b', text: 'Only the class Shelf', feedback: 'That would be true with the word private.' },
            { id: 'c', text: 'All classes in the package shop', feedback: 'shop and shop.stock are two different packages.' },
            { id: 'd', text: 'All classes in the package shop.stock' },
          ],
          correct: ['d'], explanation: 'With no word in front, a method can be used in its own package only.',
        },
      ],
    },
  ],
  masteryRequires: ['flower-shop', 'quiz'],
};

/* ================================================================== */
/* A small stand-in for JUnit                                           */
/* ================================================================== */

/**
 * JUnit is not on the learner's computer, and a lab may not download it. So the labs bring the few
 * parts they need, with the names, the behaviour and the messages of the real library (JUnit 6).
 *
 * TestRunner is ours. TestRunner.catches(test, real, broken) runs the learner's tests against a broken
 * version of a class: it loads the class file of `broken` under the name of `real`. That needs two
 * names of the same length (PoolPrice and PoolPric1), because the name is replaced in the class file.
 */
const JUNIT: (JavaFile & { hidden: true })[] = [
  {
    name: 'org/junit/jupiter/api/Test.java', hidden: true,
    source: `package org.junit.jupiter.api;

import java.lang.annotation.*;

@Target({ ElementType.ANNOTATION_TYPE, ElementType.METHOD })
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface Test {}
`,
  },
  {
    name: 'org/junit/jupiter/api/BeforeEach.java', hidden: true,
    source: `package org.junit.jupiter.api;

import java.lang.annotation.*;

@Target({ ElementType.ANNOTATION_TYPE, ElementType.METHOD })
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface BeforeEach {}
`,
  },
  {
    name: 'org/junit/jupiter/api/DisplayName.java', hidden: true,
    source: `package org.junit.jupiter.api;

import java.lang.annotation.*;

@Target({ ElementType.TYPE, ElementType.METHOD })
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface DisplayName { String value(); }
`,
  },
  {
    name: 'org/junit/jupiter/api/function/Executable.java', hidden: true,
    source: `package org.junit.jupiter.api.function;

@FunctionalInterface
public interface Executable { void execute() throws Throwable; }
`,
  },
  {
    name: 'org/opentest4j/AssertionFailedError.java', hidden: true,
    source: `package org.opentest4j;

public class AssertionFailedError extends AssertionError {
    public AssertionFailedError(String message) { super(message); }
    public AssertionFailedError(String message, Throwable cause) { super(message, cause); }
    @Override public String toString() { return getClass().getName() + (getMessage() == null || getMessage().isEmpty() ? "" : ": " + getMessage()); }
}
`,
  },
  {
    name: 'org/junit/jupiter/api/Assertions.java', hidden: true,
    source: `package org.junit.jupiter.api;

import java.util.Objects;
import org.junit.jupiter.api.function.Executable;
import org.opentest4j.AssertionFailedError;

public class Assertions {
    protected Assertions() {}

    private static AssertionFailedError failure(String message, String reason) {
        return new AssertionFailedError((message == null || message.isBlank() ? "" : message + " ==> ") + reason);
    }
    private static String show(Object o) { return "<" + o + ">"; }
    private static String withClass(Object o) {
        return o == null ? "<null>" : o.getClass().getName() + "@" + Integer.toHexString(System.identityHashCode(o)) + "<" + o + ">";
    }
    private static String difference(Object expected, Object actual) {
        return String.valueOf(expected).equals(String.valueOf(actual))
            ? "expected: " + withClass(expected) + " but was: " + withClass(actual)
            : "expected: " + show(expected) + " but was: " + show(actual);
    }
    private static void same(Object expected, Object actual, String message) {
        if (!Objects.equals(expected, actual)) throw failure(message, difference(expected, actual));
    }

    public static void assertEquals(Object expected, Object actual) { same(expected, actual, null); }
    public static void assertEquals(Object expected, Object actual, String message) { same(expected, actual, message); }
    public static void assertEquals(int expected, int actual) { same(expected, actual, null); }
    public static void assertEquals(int expected, int actual, String message) { same(expected, actual, message); }
    public static void assertEquals(int expected, Integer actual) { same(expected, actual, null); }
    public static void assertEquals(int expected, Integer actual, String message) { same(expected, actual, message); }
    public static void assertEquals(Integer expected, int actual) { same(expected, actual, null); }
    public static void assertEquals(Integer expected, int actual, String message) { same(expected, actual, message); }
    public static void assertEquals(long expected, long actual) { same(expected, actual, null); }
    public static void assertEquals(long expected, long actual, String message) { same(expected, actual, message); }
    public static void assertEquals(long expected, Long actual) { same(expected, actual, null); }
    public static void assertEquals(long expected, Long actual, String message) { same(expected, actual, message); }
    public static void assertEquals(Long expected, long actual) { same(expected, actual, null); }
    public static void assertEquals(char expected, char actual) { same(expected, actual, null); }
    public static void assertEquals(double expected, double actual) { same(expected, actual, null); }
    public static void assertEquals(double expected, double actual, String message) { same(expected, actual, message); }
    public static void assertEquals(double expected, Double actual) { same(expected, actual, null); }
    public static void assertEquals(Double expected, double actual) { same(expected, actual, null); }
    public static void assertEquals(double expected, double actual, double delta) { assertEquals(expected, actual, delta, null); }
    public static void assertEquals(double expected, double actual, double delta, String message) {
        if (delta <= 0 || Double.isNaN(delta)) throw failure(message, "positive delta expected but was: <" + delta + ">");
        if (Double.doubleToLongBits(expected) != Double.doubleToLongBits(actual) && !(Math.abs(expected - actual) <= delta)) throw failure(message, difference(expected, actual));
    }

    public static void assertNotEquals(Object unexpected, Object actual) { assertNotEquals(unexpected, actual, null); }
    public static void assertNotEquals(Object unexpected, Object actual, String message) {
        if (Objects.equals(unexpected, actual)) throw failure(message, "expected: not equal but was: " + show(actual));
    }

    public static void assertTrue(boolean condition) { assertTrue(condition, null); }
    public static void assertTrue(boolean condition, String message) { if (!condition) throw failure(message, "expected: <true> but was: <false>"); }
    public static void assertFalse(boolean condition) { assertFalse(condition, null); }
    public static void assertFalse(boolean condition, String message) { if (condition) throw failure(message, "expected: <false> but was: <true>"); }

    public static void assertNull(Object actual) { assertNull(actual, null); }
    public static void assertNull(Object actual, String message) { if (actual != null) throw failure(message, "expected: <null> but was: " + show(actual)); }
    public static void assertNotNull(Object actual) { assertNotNull(actual, null); }
    public static void assertNotNull(Object actual, String message) { if (actual == null) throw failure(message, "expected: not <null>"); }

    public static <T extends Throwable> T assertThrows(Class<T> expected, Executable code) { return assertThrows(expected, code, null); }
    public static <T extends Throwable> T assertThrows(Class<T> expected, Executable code, String message) {
        try {
            code.execute();
        } catch (Throwable actual) {
            if (expected.isInstance(actual)) return expected.cast(actual);
            throw new AssertionFailedError((message == null ? "" : message + " ==> ") + "Unexpected exception type thrown, expected: <"
                + expected.getName() + "> but was: <" + actual.getClass().getName() + ">", actual);
        }
        throw failure(message, "Expected " + expected.getName() + " to be thrown, but nothing was thrown.");
    }
    public static void assertDoesNotThrow(Executable code) {
        try {
            code.execute();
        } catch (Throwable t) {
            throw new AssertionFailedError("Unexpected exception thrown: " + t, t);
        }
    }

    public static <V> V fail() { throw new AssertionFailedError(""); }
    public static <V> V fail(String message) { throw new AssertionFailedError(message); }
}
`,
  },
  {
    name: 'TestRunner.java', hidden: true,
    source: `import java.io.InputStream;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.lang.reflect.Modifier;
import java.nio.charset.StandardCharsets;
import java.util.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

public class TestRunner {

    /** Runs every method with @Test and prints how it went. */
    public static void run(Class<?> type) {
        Map<String, String> results = results(type);
        DisplayName title = type.getAnnotation(DisplayName.class);
        System.out.println(title == null ? type.getSimpleName() : title.value());
        results.forEach((name, problem) -> System.out.println(problem == null ? "  PASSED  " + name : "  FAILED  " + name + "\\n          " + problem));
        long failed = results.values().stream().filter(Objects::nonNull).count();
        System.out.println(results.isEmpty() ? "No tests found. A test needs @Test above it."
            : "Tests run: " + results.size() + ", passed: " + (results.size() - failed) + ", failed: " + failed);
    }

    /** The name of each test, and what went wrong (null: it passed). */
    public static Map<String, String> results(Class<?> type) {
        List<Method> before = new ArrayList<>();
        List<Method> tests = new ArrayList<>();
        for (Method m : type.getDeclaredMethods()) {
            if (m.isAnnotationPresent(BeforeEach.class)) before.add(m);
            if (m.isAnnotationPresent(Test.class)) tests.add(m);
        }
        Comparator<Method> byName = Comparator.comparing(Method::getName);
        before.sort(byName);
        tests.sort(byName);
        Map<String, String> results = new LinkedHashMap<>();
        for (Method test : tests) {
            DisplayName title = test.getAnnotation(DisplayName.class);
            results.put(title == null ? test.getName() + "()" : title.value(), problem(type, before, test));
        }
        return results;
    }

    public static int count(Class<?> type) { return results(type).size(); }
    public static int failures(Class<?> type) { return (int) results(type).values().stream().filter(Objects::nonNull).count(); }

    private static String problem(Class<?> type, List<Method> before, Method test) {
        if (Modifier.isPrivate(test.getModifiers()) || Modifier.isStatic(test.getModifiers()) || test.getReturnType() != void.class || test.getParameterCount() > 0) {
            return "A test method must be void, without input, and not private or static.";
        }
        try {
            var constructor = type.getDeclaredConstructor();
            constructor.setAccessible(true);
            Object self = constructor.newInstance();   // a fresh object for every test
            for (Method m : before) { m.setAccessible(true); m.invoke(self); }
            test.setAccessible(true);
            test.invoke(self);
            return null;
        } catch (InvocationTargetException e) {
            Throwable t = e.getCause();
            String where = "";
            for (StackTraceElement f : t.getStackTrace()) {
                if (f.getClassName().equals(type.getName())) { where = " (" + f.getFileName() + ", line " + f.getLineNumber() + ")"; break; }
            }
            return (t instanceof AssertionError ? String.valueOf(t.getMessage()) : t.toString()) + where;
        } catch (ReflectiveOperationException e) {
            return "The test class could not be used: " + e;
        }
    }

    /** Does a test that passes with the real class fail with this broken version of it? */
    public static boolean catches(String test, String real, String broken) throws Exception {
        Map<?, ?> good = resultsWith(test, real, real);
        Map<?, ?> bad = resultsWith(test, real, broken);
        for (Object name : good.keySet()) if (good.get(name) == null && bad.get(name) != null) return true;
        return false;
    }

    private static Map<?, ?> resultsWith(String test, String real, String broken) throws Exception {
        ClassLoader swap = new Swap(TestRunner.class.getClassLoader(), real, broken);
        return (Map<?, ?>) swap.loadClass("TestRunner").getMethod("results", Class.class).invoke(null, swap.loadClass(test));
    }

    /** Loads everything again, and the broken class under the name of the real one. */
    private static class Swap extends ClassLoader {
        private final String real;
        private final String broken;
        Swap(ClassLoader parent, String real, String broken) { super(parent); this.real = real; this.broken = broken; }

        @Override
        protected Class<?> loadClass(String name, boolean resolve) throws ClassNotFoundException {
            Class<?> done = findLoadedClass(name);
            if (done != null) return done;
            boolean swapped = name.equals(real) || name.startsWith(real + "$");
            String file = (swapped ? broken + name.substring(real.length()) : name).replace('.', '/') + ".class";
            if (name.startsWith("java.")) return super.loadClass(name, resolve);
            try (InputStream in = getParent().getResourceAsStream(file)) {
                if (in == null) return super.loadClass(name, resolve);
                byte[] bytes = in.readAllBytes();
                if (swapped) bytes = new String(bytes, StandardCharsets.ISO_8859_1).replace(broken, real).getBytes(StandardCharsets.ISO_8859_1);
                return defineClass(name, bytes, 0, bytes.length);
            } catch (java.io.IOException e) {
                throw new ClassNotFoundException(name, e);
            }
        }
    }
}
`,
  },
];

/** A hidden, broken version of a class: the last letter of its name becomes `mark`, and `from` becomes `to`. */
function broken(source: string, name: string, mark: string, from: string, to: string): JavaFile & { hidden: true } {
  const other = name.slice(0, -1) + mark;
  return { name: `${other}.java`, hidden: true, source: source.replace(new RegExp(`\\b${name}\\b`, 'g'), other).replace(from, () => to) };
}

/** All tests of the learner pass. If not, the check names the ones that fail. */
const allPass = (test: string): string =>
  `Check.same("no failing tests", TestRunner.failures(${test}.class) == 0 ? "no failing tests" : "failing: " + TestRunner.results(${test}.class).entrySet().stream().filter(e -> e.getValue() != null).map(Map.Entry::getKey).collect(java.util.stream.Collectors.joining(", ")))`;

/** One test of the learner exists and passes. */
const passes = (test: string, method: string): string =>
  `Check.same("${method} passes", !TestRunner.results(${test}.class).containsKey("${method}()") ? "JUnit finds no test called ${method}" : TestRunner.results(${test}.class).get("${method}()") == null ? "${method} passes" : TestRunner.results(${test}.class).get("${method}()"))`;

/** The learner's tests fail with this broken class. */
const notices = (test: string, real: string, mark: string): string =>
  found(`TestRunner.catches("${test}", "${real}", "${real.slice(0, -1)}${mark}")`, 'a test that fails when this rule is broken', 'no passing test that looks at this rule');

/* ================================================================== */
/* java.junit                                                           */
/* ================================================================== */

const FERRY = `public class Ferry {

    // The ferry has 12 seats. A number of people below 0 is refused.
    public static int seatsLeft(int people) {
        if (people < 0) throw new IllegalArgumentException("People below 0: " + people);
        return 12 - people;
    }

    public static boolean isFull(int people) {
        return people >= 12;
    }
}
`;

const POOL_PRICE = `public class PoolPrice {

    // Under 4 years: free. From 4 to 17: 3 euros. From 18 to 64: 6 euros.
    // From 65: 4 euros. An age below 0 is refused.
    public static int forAge(int age) {
        if (age < 0) throw new IllegalArgumentException("Age below 0: " + age);
        if (age < 4) return 0;
        if (age < 18) return 3;
        if (age < 65) return 6;
        return 4;
    }
}
`;

const junit: Lesson = {
  estimatedMinutes: 75,
  objectives: [
    { id: 'o1', text: 'Explain what a test is for, and when it pays off.' },
    { id: 'o2', text: 'Write a test class with @Test, assertEquals, assertTrue and assertThrows.' },
    { id: 'o3', text: 'Build a test in three parts: arrange, act, assert.' },
    { id: 'o4', text: 'Choose tests for each rule, and for both sides of each edge.' },
    { id: 'o5', text: 'Read a failing test and find the mistake in the code.' },
  ],
  newTerms: [
    { term: 'test', plain: 'A small piece of code that uses your code and checks the result.' },
    { term: 'JUnit', plain: 'The library most Java projects use to write tests. It finds your tests, runs them and reports.' },
    { term: 'assert', plain: 'To state what must be true. If it is not, the test fails.' },
    { term: 'edge', plain: 'The value where a rule starts or stops, such as the 18th birthday.' },
    { term: 'arrange, act, assert', plain: 'The three parts of a test: prepare, do one thing, check the result.' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'The check before take-off',
      intro: 'Before every flight, a pilot goes through a list. Lights? Doors? Fuel? The plane flew well yesterday, and it is checked again today.',
      pairs: [
        { icon: '📋', everyday: 'The checklist', idea: 'Your test class' },
        { icon: '✅', everyday: 'One line on the list: "Doors closed"', idea: 'One [[test]]: it checks one rule' },
        { icon: '🔦', everyday: 'What it should be, and what it is', idea: '[[assert]]: compare the expected value with the real one' },
        { icon: '🛬', everyday: 'One line fails, and the plane stays on the ground', idea: 'One failing test stops the build' },
      ],
      limits: 'A checklist takes minutes. Tests run in seconds, so you can run them after every change.',
    },
    {
      kind: 'text',
      heading: 'Why write tests?',
      body: 'So far, you tested by running a program and looking at what it prints. That works once. But will you check all of it again after the next change?\n\nA test remembers for you what is right. You write it once, and the computer checks it every time.\n\nThat pays off later. You can change old code without fear, because the tests tell you at once when something breaks.\n\nTests cannot prove that there are no mistakes at all. They prove that the cases you wrote down still work.',
    },
    {
      kind: 'code',
      heading: 'Something to test: a car park',
      language: 'java',
      code: `// The first hour is free. Each hour after it costs 2 euros.
// Nobody pays more than 20 euros a day.
class CarPark {
    static int price(int hours) {
        if (hours < 0) throw new IllegalArgumentException("Hours below 0: " + hours);
        if (hours <= 1) return 0;
        return Math.min(20, (hours - 1) * 2);
    }
}

System.out.println(CarPark.price(3));   // 4`,
      caption: 'Four rules: a free hour, a price per hour, a highest price, and no negative hours. Each rule deserves a test.',
    },
    {
      kind: 'code',
      heading: 'The first test class',
      language: 'java',
      code: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.assertEquals;

class CarParkTest {

    @Test
    void firstHourIsFree() {
        assertEquals(0, CarPark.price(1));
    }

    @Test
    void threeHoursCostFourEuros() {
        int price = CarPark.price(3);
        assertEquals(4, price);        // expected first, then the real result
    }
}`,
      caption: 'JUnit looks for methods with the note `@Test` and runs each one. There is no main method. Without the JUnit library, this file does not build. `import static` lets you write assertEquals without a class name in front.',
    },
    {
      kind: 'steps',
      heading: 'The three parts of a test',
      steps: [
        { title: 'Arrange', detail: 'Prepare what you need: make an object, fill a list. A very small test may not need this part.' },
        { title: 'Act', detail: 'Do the one thing you want to test, and keep the result.' },
        { title: 'Assert', detail: 'Compare the result with what you expect. You work out the expected value yourself, from the rule.' },
      ],
    },
    {
      kind: 'code',
      heading: 'The three parts in one test',
      language: 'java',
      code: `import org.junit.jupiter.api.Test;
import java.util.ArrayList;
import java.util.List;
import static org.junit.jupiter.api.Assertions.assertEquals;

class GuestListTest {

    @Test
    void oneMoreGuestMakesThree() {
        // arrange: prepare a list with two guests
        List<String> guests = new ArrayList<>(List.of("Ada", "Bo"));

        // act: do the one thing that we test
        guests.add("Cem");

        // assert: compare with what we expect
        assertEquals(3, guests.size());
    }
}`,
      caption: 'The comments are only here to show the parts. Most people leave an empty line between them. Without the JUnit library, this file does not build.',
    },
    {
      kind: 'trace',
      heading: 'What an assert really does',
      intro: 'There is no magic in assertEquals. Here is a home-made one, and a price method with a mistake: it forgot the free hour.',
      language: 'java',
      code: `public class Main {
    static int price(int hours) {
        return hours * 2;
    }

    static void assertEquals(int expected, int actual) {
        if (expected != actual) {
            throw new AssertionError("expected: <" + expected + "> but was: <" + actual + ">");
        }
    }

    public static void main(String[] args) {
        assertEquals(0, price(0));
        System.out.println("Test 1 passed");
        assertEquals(4, price(3));
        System.out.println("Test 2 passed");
    }
}`,
      steps: [
        { line: 13, say: 'The first test: zero hours should cost 0.' },
        { line: 3, say: 'price(0) gives 0 * 2, which is 0.', vars: { hours: '0' } },
        { line: 7, say: 'Are they different? No. So assertEquals does nothing, and the test goes on.', vars: { expected: '0', actual: '0' } },
        { line: 14, say: 'No news is good news.', out: 'Test 1 passed' },
        { line: 15, say: 'The second test: three hours should cost 4, because the first hour is free.' },
        { line: 3, say: 'price(3) gives 3 * 2, which is 6.', vars: { hours: '3' } },
        { line: 7, say: 'Are they different? Yes: 4 and 6.', vars: { expected: '4', actual: '6' } },
        { line: 8, say: 'So it throws an error with both values in it. Nobody catches it here, and the program stops. JUnit would catch it, mark the test as failed and go on with the next test.', vars: { expected: '4', actual: '6' }, out: 'Exception in thread "main" java.lang.AssertionError: expected: <4> but was: <6>' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Three asserts to start with',
      steps: [
        { title: '`assertEquals(expected, actual)`', detail: 'Both must be equal. For two objects, it asks their `equals` method. For numbers with a decimal point, add how much they may differ: `assertEquals(0.3, sum, 0.001)`.' },
        { title: '`assertTrue(condition)`', detail: 'The condition must be true. `assertFalse` is the opposite.' },
        { title: '`assertThrows(Some.class, () -> ...)`', detail: 'The code in the lambda must throw this kind of exception. If nothing is thrown, the test fails.' },
      ],
    },
    {
      kind: 'code',
      heading: 'Testing that something is refused, and a fresh start for each test',
      language: 'java',
      code: `import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.util.ArrayList;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class WaitingListTest {
    private List<String> waiting;

    @BeforeEach
    void startWithTwoPeople() {              // runs before every single test
        waiting = new ArrayList<>(List.of("Ada", "Bo"));
    }

    @Test
    void newPersonGoesToTheEnd() {
        waiting.add("Cem");
        assertEquals("Cem", waiting.getLast());
    }

    @Test
    void thereIsNoThirdPerson() {            // Cem is not here: this is a new list
        assertThrows(IndexOutOfBoundsException.class, () -> waiting.get(2));
    }
}`,
      caption: 'Without the JUnit library, this file does not build. `assertThrows` needs a lambda, so that it can run the code itself and catch what comes out.',
    },
    {
      kind: 'pipeline',
      heading: 'What JUnit does with a test class',
      intro: 'Every test gets its own new object. So one test cannot spoil another one.',
      stages: [
        { name: 'Find the tests', detail: 'JUnit looks for methods with the note @Test. You know how: with reflection.', view: '@Test newPersonGoesToTheEnd\n@Test thereIsNoThirdPerson' },
        { name: 'Make a new object', detail: 'It makes a WaitingListTest just for the first test.', view: 'new WaitingListTest()' },
        { name: 'Run @BeforeEach', detail: 'The list is filled.', view: 'waiting = [Ada, Bo]' },
        { name: 'Run the test', detail: 'Cem is added, and the assert is happy.', view: 'waiting = [Ada, Bo, Cem]\nPASSED' },
        { name: 'Start again for the next test', detail: 'A new object, and a new list. Cem is gone.', view: 'new WaitingListTest()\nwaiting = [Ada, Bo]' },
        { name: 'Report', detail: 'At the end, JUnit says how many tests ran and which ones failed. Do not count on any order of the tests.', view: 'Tests run: 2, Failures: 0' },
      ],
    },
    {
      kind: 'text',
      heading: 'Which tests do I need?',
      body: 'Go through the rules, one by one. Write at least one test for each rule. Give it a name that says the rule, such as `firstHourIsFree`. When it fails, the name already tells you what is broken.\n\nThen look at the [[edge|edges]]. Most mistakes hide there, because `<` and `<=` are easy to mix up.\n\nTake the highest price of the car park. 11 hours cost exactly 20 euros. 12 hours would cost 22, but the limit makes it 20. So test 10, 11 and 12 hours: 18, 20 and 20 euros.\n\nTest **both sides** of an edge. A test in the middle, such as 5 hours, never notices that the edge has moved.',
    },
    {
      kind: 'code',
      heading: 'Reading a failing test',
      language: 'text',
      code: `[ERROR] Failures:
[ERROR]   CarParkTest.threeHoursCostFourEuros:14 expected: <4> but was: <6>
[ERROR] Tests run: 2, Failures: 1, Errors: 0, Skipped: 0`,
      caption: 'This is what Maven shows. Read it like a sentence: in CarParkTest, the test threeHoursCostFourEuros failed on line 14. It wanted 4 and got 6.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Never copy the answer from the program',
      body: 'It is tempting to run the code, see 6, and write 6 into the test. Then the test only proves that the code does what it does.\n\nWork out the expected value yourself, from the rule. If test and code disagree, first ask which of the two is wrong. It can be the test.',
    },
    {
      kind: 'steps',
      heading: 'Try it on your computer',
      steps: [
        { title: 'Open your Maven project', detail: 'Use the one from the last lesson, with the JUnit part in its pom.xml.' },
        { title: 'Make the test file', detail: 'Tests go in src/test/java, in the same package as the class they test. CarPark gets a CarParkTest.' },
        { title: 'Run it in the editor', detail: 'Click the green arrow next to the class or next to one test.' },
        { title: 'Run all tests with Maven', detail: 'Type `mvn test`. By default, Maven looks for classes with names such as CarParkTest, so keep the word Test at the end.' },
        { title: 'Break something on purpose', detail: 'Change a `<` to `<=` in the class and run the tests again. Does one fail? If not, a test is missing.' },
      ],
    },
    {
      kind: 'callout',
      tone: 'tip',
      title: 'About the labs below',
      body: 'JUnit is a download, and this app works without the internet. So the labs use a small copy of the parts of JUnit they need, with the same names and messages.\n\nThe tests you write here work in a real project as they are. Only the report looks a little different.',
    },
    {
      kind: 'summary',
      points: [
        'A test uses your code and checks one rule. JUnit runs all methods with @Test.',
        'Arrange, act, assert: prepare, do one thing, check the result.',
        'In assertEquals, the expected value comes first.',
        '@BeforeEach runs before every test, so each test starts fresh.',
        'Write a test for each rule, and test both sides of each edge.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Writing `assertEquals(price, 4)` with the real result first.', why: 'The test still passes and fails at the right times. But its message is the wrong way round and sends you looking in the wrong place.', fix: 'Put the expected value first, then the real one.' },
    { mistake: 'Forgetting `@Test` above a method.', why: 'JUnit does not see the method. Nothing fails, and you believe that the rule is tested.', fix: 'Look at the number of tests in the report. It should go up with each new test.' },
    { mistake: 'Testing five rules in one test.', why: 'The first assert that fails stops the test. You learn nothing about the other four.', fix: 'Write one small test for each rule, with a name that says the rule.' },
  ],
  realWorld: [
    'In most Java teams, every change comes with its tests. A change without them is sent back.',
    'When a mistake is found, good teams first write a test that fails because of it. Then they fix the code. So the same mistake cannot come back unseen.',
    'Large projects have tens of thousands of tests, and a computer runs them after every change.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'ferry-tests',
      title: 'Warm-Up: Four Tests for a Ferry',
      brief: 'The class Ferry is correct. Its four tests are not finished yet. Complete one test at a time, and run them after each change.',
      difficulty: 2,
      xp: 50,
      hints: [
        'The ferry has 12 seats, and five people are on it. 12 - 5 is the number you expect.',
        'JUnit looks for the note `@Test`. Put it on the line above the method.',
        'For job 3: `assertTrue(Ferry.isFull(12));`.',
        'For job 4: `assertThrows(IllegalArgumentException.class, () -> Ferry.seatsLeft(-1));`.',
      ],
      starter: [{
        name: 'FerryTest.java',
        source: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class FerryTest {

    // 1. The ferry has 12 seats. How many are left with five people?
    //    The 0 is wrong. Write the number that you expect.
    @Test
    void fivePeopleLeaveSeats() {
        assertEquals(0, Ferry.seatsLeft(5));
    }

    // 2. This test is fine, but JUnit does not see it. What is missing above it?
    void emptyFerryIsNotFull() {
        assertFalse(Ferry.isFull(0));
    }

    // 3. Twelve people fill the ferry. Check it with assertTrue and Ferry.isFull.
    @Test
    void twelvePeopleFillTheFerry() {
    }

    // 4. Minus one person is refused. Check it with assertThrows and Ferry.seatsLeft.
    @Test
    void minusOnePersonIsRefused() {
    }
}
`,
      }],
      solution: [{
        name: 'FerryTest.java',
        source: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class FerryTest {

    // 1. The ferry has 12 seats. How many are left with five people?
    //    The 0 is wrong. Write the number that you expect.
    @Test
    void fivePeopleLeaveSeats() {
        assertEquals(7, Ferry.seatsLeft(5));
    }

    // 2. This test is fine, but JUnit does not see it. What is missing above it?
    @Test
    void emptyFerryIsNotFull() {
        assertFalse(Ferry.isFull(0));
    }

    // 3. Twelve people fill the ferry. Check it with assertTrue and Ferry.isFull.
    @Test
    void twelvePeopleFillTheFerry() {
        assertTrue(Ferry.isFull(12));
    }

    // 4. Minus one person is refused. Check it with assertThrows and Ferry.seatsLeft.
    @Test
    void minusOnePersonIsRefused() {
        assertThrows(IllegalArgumentException.class, () -> Ferry.seatsLeft(-1));
    }
}
`,
      }],
      support: [
        { name: 'Ferry.java', source: FERRY },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // Finds and runs all your tests. In a real project, your editor or Maven does this.
        TestRunner.run(FerryTest.class);
    }
}
`,
        },
        ...JUNIT,
        broken(FERRY, 'Ferry', '1', 'people >= 12', 'people > 12'),
        broken(FERRY, 'Ferry', '2', 'if (people < 0) throw new IllegalArgumentException("People below 0: " + people);', ''),
      ],
      tests: [
        { id: 't1', description: 'The test with five people expects the right number', assert: passes('FerryTest', 'fivePeopleLeaveSeats') },
        { id: 't2', description: 'JUnit finds the test for the empty ferry', assert: passes('FerryTest', 'emptyFerryIsNotFull') },
        { id: 't3', description: 'Your tests notice when twelve people do not fill the ferry', assert: `${passes('FerryTest', 'twelvePeopleFillTheFerry')} && ${notices('FerryTest', 'Ferry', '1')}` },
        { id: 't4', description: 'Your tests notice when minus one person is no longer refused', assert: `${passes('FerryTest', 'minusOnePersonIsRefused')} && ${notices('FerryTest', 'Ferry', '2')}` },
      ],
      solutionAfterAttempts: 3,
      timeoutMs: 10000,
    },
    {
      kind: 'java',
      id: 'pool-tests',
      title: 'Test the Swimming Pool Prices',
      brief: 'PoolPrice is correct today. Write the tests that keep it correct. Your tests must pass now, and they must fail when somebody breaks a rule. Main runs your tests.',
      difficulty: 4,
      xp: 130,
      hints: [
        'The edge at 4 needs two tests: a child of 3 swims for free, and a child of 4 pays 3 euros.',
        'Do the same for the other edges: 17 and 18, then 64 and 65.',
        'For step 5: `assertThrows(IllegalArgumentException.class, () -> PoolPrice.forAge(-1));`',
        'If a check says that your tests do not notice something, look at the two ages next to that edge.',
      ],
      starter: [{
        name: 'PoolPriceTest.java',
        source: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PoolPriceTest {

    // 1. An example: this test is finished.
    @Test
    void adultPaysSixEuros() {
        assertEquals(6, PoolPrice.forAge(30));
    }

    // 2. The edge at 4 years: test the last age that is free,
    //    and the first age that pays.

    // 3. The edge at 18 years: test both sides.

    // 4. The edge at 65 years: test both sides.

    // 5. An age below 0 is refused with an IllegalArgumentException.

}
`,
      }],
      solution: [{
        name: 'PoolPriceTest.java',
        source: `import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class PoolPriceTest {

    // 1. An example: this test is finished.
    @Test
    void adultPaysSixEuros() {
        assertEquals(6, PoolPrice.forAge(30));
    }

    // 2. The edge at 4 years: test the last age that is free,
    //    and the first age that pays.
    @Test
    void childOfThreeIsFree() {
        assertEquals(0, PoolPrice.forAge(3));
    }

    @Test
    void childOfFourPaysThreeEuros() {
        assertEquals(3, PoolPrice.forAge(4));
    }

    // 3. The edge at 18 years: test both sides.
    @Test
    void seventeenIsStillAChild() {
        assertEquals(3, PoolPrice.forAge(17));
    }

    @Test
    void eighteenPaysTheAdultPrice() {
        assertEquals(6, PoolPrice.forAge(18));
    }

    // 4. The edge at 65 years: test both sides.
    @Test
    void sixtyFourPaysTheAdultPrice() {
        assertEquals(6, PoolPrice.forAge(64));
    }

    @Test
    void sixtyFivePaysFourEuros() {
        assertEquals(4, PoolPrice.forAge(65));
    }

    // 5. An age below 0 is refused with an IllegalArgumentException.
    @Test
    void ageBelowZeroIsRefused() {
        assertThrows(IllegalArgumentException.class, () -> PoolPrice.forAge(-1));
    }
}
`,
      }],
      support: [
        { name: 'PoolPrice.java', source: POOL_PRICE },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        // Finds and runs all your tests. In a real project, your editor or Maven does this.
        TestRunner.run(PoolPriceTest.class);
    }
}
`,
        },
        ...JUNIT,
        broken(POOL_PRICE, 'PoolPrice', '1', 'age < 4', 'age < 3'),
        broken(POOL_PRICE, 'PoolPrice', '2', 'age < 4', 'age <= 4'),
        broken(POOL_PRICE, 'PoolPrice', '3', 'age < 18', 'age < 17'),
        broken(POOL_PRICE, 'PoolPrice', '4', 'age < 18', 'age <= 18'),
        broken(POOL_PRICE, 'PoolPrice', '5', 'age < 65', 'age < 64'),
        broken(POOL_PRICE, 'PoolPrice', '6', 'age < 65', 'age <= 65'),
        broken(POOL_PRICE, 'PoolPrice', '7', 'if (age < 0) throw new IllegalArgumentException("Age below 0: " + age);', ''),
      ],
      tests: [
        { id: 't1', description: 'All your tests pass, and there are at least 5 of them', assert: `${allPass('PoolPriceTest')} && Check.same("at least 5 tests", TestRunner.count(PoolPriceTest.class) >= 5 ? "at least 5 tests" : "only " + TestRunner.count(PoolPriceTest.class))` },
        { id: 't2', description: 'Your tests notice when a child of 3 has to pay', assert: notices('PoolPriceTest', 'PoolPrice', '1') },
        { id: 't3', description: 'Your tests notice when a child of 4 swims for free', assert: notices('PoolPriceTest', 'PoolPrice', '2') },
        { id: 't4', description: 'Your tests notice when the edge at 18 moves by one year, in either direction', assert: `${notices('PoolPriceTest', 'PoolPrice', '3')} && ${notices('PoolPriceTest', 'PoolPrice', '4')}` },
        { id: 't5', description: 'Your tests notice when the edge at 65 moves by one year, in either direction', assert: `${notices('PoolPriceTest', 'PoolPrice', '5')} && ${notices('PoolPriceTest', 'PoolPrice', '6')}` },
        { id: 't6', description: 'Your tests notice when an age below 0 is no longer refused', assert: notices('PoolPriceTest', 'PoolPrice', '7') },
      ],
      solutionAfterAttempts: 4,
      timeoutMs: 10000,
    },
    {
      kind: 'java',
      id: 'coffee-card',
      title: 'Bug Hunt: The Coffee Card',
      brief: 'After five paid coffees, the next one is free, and the card starts again. The tests say that something is wrong. Run them, read what they tell you, and fix CoffeeCard.java. The tests are right.',
      difficulty: 3,
      xp: 120,
      hints: [
        'Start with the simplest failing test: newCardHasNoStamps. How can a new card already have stamps?',
        'A `static` field exists once, for all cards together. Should all customers share their stamps?',
        'Now look at the free coffee. After five stamps, is `stamps > 5` true?',
        'The last test wants an IllegalArgumentException for a price below 0. Refuse it before anything else happens.',
      ],
      starter: [{
        name: 'CoffeeCard.java',
        source: `public class CoffeeCard {
    private static int stamps = 0;

    // Buys one coffee. Gives back what the customer pays.
    public double buy(double price) {
        if (stamps > 5) {
            stamps = 0;
            return 0;
        }
        stamps++;
        return price;
    }

    public int stamps() {
        return stamps;
    }
}
`,
      }],
      solution: [{
        name: 'CoffeeCard.java',
        source: `public class CoffeeCard {
    private int stamps = 0;

    // Buys one coffee. Gives back what the customer pays.
    public double buy(double price) {
        if (price < 0) {
            throw new IllegalArgumentException("Price below 0: " + price);
        }
        if (stamps >= 5) {
            stamps = 0;
            return 0;
        }
        stamps++;
        return price;
    }

    public int stamps() {
        return stamps;
    }
}
`,
      }],
      support: [
        {
          name: 'CoffeeCardTest.java',
          source: `import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CoffeeCardTest {
    private CoffeeCard card;

    @BeforeEach
    void takeANewCard() {
        card = new CoffeeCard();
    }

    private void buyCoffees(int count) {
        for (int i = 0; i < count; i++) card.buy(3.0);
    }

    @Test
    void newCardHasNoStamps() {
        assertEquals(0, card.stamps());
    }

    @Test
    void aPaidCoffeeGivesOneStamp() {
        assertEquals(3.0, card.buy(3.0), 0.001);
        assertEquals(1, card.stamps());
    }

    @Test
    void theFifthCoffeeIsStillPaid() {
        buyCoffees(4);
        assertEquals(3.0, card.buy(3.0), 0.001);
    }

    @Test
    void theSixthCoffeeIsFree() {
        buyCoffees(5);
        assertEquals(0.0, card.buy(3.0), 0.001);
    }

    @Test
    void afterAFreeCoffeeTheCardStartsAgain() {
        buyCoffees(6);
        assertEquals(0, card.stamps());
    }

    @Test
    void aPriceBelowZeroIsRefused() {
        assertThrows(IllegalArgumentException.class, () -> card.buy(-1));
    }
}
`,
        },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        TestRunner.run(CoffeeCardTest.class);
    }
}
`,
        },
        ...JUNIT,
      ],
      tests: [
        { id: 't1', description: 'All six tests pass', assert: allPass('CoffeeCardTest') },
        { id: 't2', description: 'Two customers do not share their stamps', assert: '{ var a = new CoffeeCard(); var b = new CoffeeCard(); a.buy(2); a.buy(2); b.buy(2); return Check.same(2, a.stamps()) && Check.same(1, b.stamps()); }' },
        { id: 't3', description: 'In twelve coffees for 2 euros, exactly two are free', assert: '{ var c = new CoffeeCard(); double sum = 0; for (int i = 0; i < 12; i++) sum += c.buy(2); return Check.same(20.0, sum); }' },
        { id: 't4', description: 'A refused price gives no stamp', assert: '{ var c = new CoffeeCard(); return Check.throwsA(IllegalArgumentException.class, () -> c.buy(-0.5)) && Check.same(0, c.stamps()); }' },
      ],
      solutionAfterAttempts: 4,
      rootCause: 'The tests led to three mistakes:\n\n- `stamps` was `static`. So there was one number for all cards in the world, and a new card started with the stamps of the others.\n- `stamps > 5` came one coffee too late. After five stamps, the next coffee is free, so it must be `>= 5`.\n- A price below 0 was accepted.\n\nThe first mistake is the hardest to see, because stamps from one test were left over in the next one. It is wise to start with the simplest failing test.',
    },
    {
      kind: 'match',
      id: 'pick-the-assert',
      title: 'Pick the Assert',
      brief: 'Each card is a rule of a cinema. Drop it on the assert that checks it best.',
      difficulty: 2,
      xp: 60,
      hints: ['Is there an exact value to compare?', '"Refused" usually means an exception.'],
      targets: [
        { id: 'equals', label: 'assertEquals', detail: 'An exact value' },
        { id: 'true', label: 'assertTrue', detail: 'A yes or no question' },
        { id: 'throws', label: 'assertThrows', detail: 'It must be refused' },
      ],
      cards: [
        { id: 'c1', label: 'A ticket for a child costs 7 euros', targetId: 'equals', wrongFeedback: 'You know the exact value, so compare it. A failing test then shows both numbers.' },
        { id: 'c2', label: 'Booking minus one seat stops with an exception', targetId: 'throws', wrongFeedback: 'The exception itself is what you want to see.' },
        { id: 'c3', label: 'After booking seat 12, `isTaken(12)` says yes', targetId: 'true', wrongFeedback: '`isTaken` gives true or false.' },
        { id: 'c4', label: 'Three bookings leave 47 of 50 seats', targetId: 'equals', wrongFeedback: 'Compare with 47. Then you also see the wrong number when it fails.' },
        { id: 'c5', label: 'The same seat cannot be booked twice', targetId: 'throws', wrongFeedback: 'The second booking must be refused.' },
        { id: 'c6', label: 'A new cinema `isEmpty()`', targetId: 'true', wrongFeedback: '`isEmpty` gives true or false.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Would the Test Notice?',
      brief: 'Think like a test: what does it check, and what does it miss?',
      difficulty: 3,
      xp: 90,
      hints: ['Look at both sides of each edge.', 'A failing assert stops its own test, not the others.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'choice', style: 'code-reading', prompt: 'From 10 books, the price is 4 euros a book. Before that, it is 5. Somebody wrote this method. Which test finds the mistake?', codeLanguage: 'java',
          code: `static int price(int books) {
    if (books > 10) return books * 4;
    return books * 5;
}`,
          options: [
            { id: 'a', text: 'One with 9 books', feedback: '9 books cost 45 euros, and the method says 45 too.' },
            { id: 'b', text: 'One with 10 books' },
            { id: 'c', text: 'One with 20 books', feedback: '20 is far from the edge. The method gives the right 80 euros.' },
          ],
          correct: ['b'], explanation: '10 books should cost 40 euros. The method says 50, because it uses `>` and not `>=`.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `static void assertEquals(int expected, int actual) {
    if (expected != actual) throw new AssertionError("no");
}
static void check(int expected, int actual) {
    try {
        assertEquals(expected, actual);
        System.out.print("P");
    } catch (AssertionError e) {
        System.out.print("F");
    }
}

check(6, 2 * 3);
check(7, 2 + 6);
check(0, 3 / 4);`,
          accept: ['PFP'], explanation: '2 * 3 is 6, so it passes. 2 + 6 is 8, so it fails. 3 / 4 is 0 with whole numbers, so it passes.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading', prompt: 'Both tests are in one class. The second one runs after the first one. How long is the list in the second test?', codeLanguage: 'java',
          code: `private List<String> cart;

@BeforeEach
void start() { cart = new ArrayList<>(List.of("milk")); }

@Test
void first() { cart.add("bread"); assertEquals(2, cart.size()); }

@Test
void second() { assertEquals(____, cart.size()); }`,
          options: [
            { id: 'a', text: '0', feedback: '`start` runs before this test too, and it puts milk in the cart.' },
            { id: 'b', text: '2', feedback: 'The bread went into the list of the first test. This test has a new one.' },
            { id: 'c', text: '3', feedback: 'Nothing from the first test is left.' },
            { id: 'd', text: '1' },
          ],
          correct: ['d'], explanation: '`@BeforeEach` runs before every test. So the second test starts with a new list with only milk in it.',
        },
        {
          id: 'q4', type: 'choice', style: 'scenario', prompt: 'A test fails with `expected: <12> but was: <10>`. What do you know?',
          options: [
            { id: 'a', text: 'The code gave 10, but the test wanted 12' },
            { id: 'b', text: 'The code gave 12, but the test wanted 10', feedback: 'The expected value is what the test wanted.' },
            { id: 'c', text: 'The code is wrong for sure', feedback: 'Often it is. But the test can be wrong too. Check the rule first.' },
          ],
          correct: ['a'], explanation: 'First comes what the test expected, then what it really got.',
        },
        {
          id: 'q5', type: 'choice', style: 'concept', prompt: 'Why does `assertThrows` get a lambda and not just the call itself?',
          options: [
            { id: 'a', text: 'Because a lambda is faster', feedback: 'Speed has nothing to do with it.' },
            { id: 'b', text: 'Because every assert needs a lambda', feedback: '`assertEquals` gets plain values.' },
            { id: 'c', text: 'So that assertThrows can run the code itself and catch the exception' },
          ],
          correct: ['c'], explanation: 'A plain call would run first. Its exception would stop the test before assertThrows even started.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'You write a new test, but the report still says "Tests run: 5", as before. What is the most likely reason?',
          options: [
            { id: 'a', text: 'The new test passed, and only failures are counted', feedback: 'The number counts all tests that ran.' },
            { id: 'b', text: 'The method has no `@Test` above it' },
            { id: 'c', text: 'JUnit runs at most five tests in a class', feedback: 'There is no such limit.' },
          ],
          correct: ['b'], explanation: 'JUnit finds tests by their note. Without it, the method is an ordinary method that nobody calls.',
        },
      ],
    },
  ],
  masteryRequires: ['pool-tests', 'quiz'],
};

/* ================================================================== */
/* java.library-app                                                     */
/* ================================================================== */

const GENRE = 'public enum Genre { NOVEL, SCIENCE, HISTORY, CHILDREN }\n';

const LIBRARY_EXCEPTION = `/** The library refuses something, and the message says why. */
public class LibraryException extends RuntimeException {
    public LibraryException(String message) {
        super(message);
    }
}
`;

const BOOK = `public record Book(String id, String title, String author, Genre genre) {

    public Book {
        if (id.isBlank() || title.isBlank()) {
            throw new IllegalArgumentException("A book needs an id and a title");
        }
        // Later, a ; separates the parts of a line in our file. So it may not be in the text.
        if ((id + title + author).contains(";")) {
            throw new IllegalArgumentException("A ; is not allowed: " + title);
        }
    }
}
`;

const LIBRARY = `import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class Library {
    public static final int MAX_LOANS = 3;

    private final Map<String, Book> books = new LinkedHashMap<>();    // book id -> book
    private final Map<String, String> loans = new LinkedHashMap<>();  // book id -> member

    public void add(Book book) {
        if (books.containsKey(book.id())) {
            throw new LibraryException("There is already a book with id " + book.id());
        }
        books.put(book.id(), book);
    }

    public Optional<Book> find(String id) {
        return Optional.ofNullable(books.get(id));
    }

    public List<Book> search(String text) {
        String wanted = text.toLowerCase();
        return books.values().stream()
            .filter(b -> b.title().toLowerCase().contains(wanted))
            .toList();
    }

    public List<Book> all() {
        return List.copyOf(books.values());
    }

    public void lend(String id, String member) {
        if (member.isBlank() || member.contains(";")) {
            throw new LibraryException("This is not a member name: " + member);
        }
        if (!books.containsKey(id)) {
            throw new LibraryException("There is no book with id " + id);
        }
        if (loans.containsKey(id)) {
            throw new LibraryException("Somebody already has book " + id);
        }
        if (loansOf(member) >= MAX_LOANS) {
            throw new LibraryException(member + " already has " + MAX_LOANS + " books");
        }
        loans.put(id, member);
    }

    public void giveBack(String id) {
        if (!loans.containsKey(id)) {
            throw new LibraryException("Nobody has book " + id);
        }
        loans.remove(id);
    }

    public Optional<String> borrower(String id) {
        return Optional.ofNullable(loans.get(id));
    }

    public long loansOf(String member) {
        return loans.values().stream().filter(m -> m.equals(member)).count();
    }
}
`;

const libraryApp: Lesson = {
  estimatedMinutes: 140,
  objectives: [
    { id: 'o1', text: 'Turn a list of rules into classes, records and methods.' },
    { id: 'o2', text: 'Give each class one job, and keep its data private.' },
    { id: 'o3', text: 'Refuse what is not allowed with your own exception, before anything changes.' },
    { id: 'o4', text: 'Save an app to a text file and load it again.' },
    { id: 'o5', text: 'Prove the rules with tests that notice when a rule is broken.' },
  ],
  newTerms: [
    { term: 'design', plain: 'Deciding which classes there are and what each one is responsible for, before you write them.' },
    { term: 'file format', plain: 'The agreement about what a line in your file looks like.' },
    { term: 'server', plain: 'A computer, or a program on it, that waits for questions from other computers and answers them.', concept: 'client-server' },
    { term: 'request', plain: 'One such question, for example: "Show me book b1".', concept: 'request-response' },
    { term: 'database', plain: 'A program that keeps a lot of data safe, and lets many people use it at the same time.', concept: 'database' },
    { term: 'Spring Boot', plain: 'A popular set of Java libraries for building the part of a website that visitors do not see.', concept: 'spring' },
  ],
  sections: [
    {
      kind: 'analogy',
      title: 'Opening a small library',
      intro: 'Before the first visitor comes, you decide a few things. What is written on a book card? Who may borrow, and how many? Where do the cards go at night?',
      pairs: [
        { icon: '📇', everyday: 'The card of each book', idea: 'A record: plain data that never changes' },
        { icon: '🧑', everyday: 'The person at the desk who knows the rules', idea: 'The class Library: nobody gets around it' },
        { icon: '✋', everyday: '"Sorry, you already have three books"', idea: 'Your own exception, with a clear message' },
        { icon: '🗄️', everyday: 'The cabinet where the cards go at night', idea: 'The file: it is still there tomorrow' },
      ],
      limits: 'A person at the desk can make an exception for a friend. Your class cannot. It does exactly what the rules say.',
    },
    {
      kind: 'text',
      heading: 'What you will build',
      body: 'This lesson has few new ideas. You put together what you know. After a short warm-up, there are four labs:\n\n- **The catalogue:** books that can be added and found.\n- **The lending desk:** the rules for borrowing.\n- **The memory:** save, load and report.\n- **The proof:** tests for the rules.\n\nEach lab starts with the finished parts of the labs before it. So if you get stuck in one, you can still go on with the next.\n\nTake your time. An app like this is not written in one go, not even by professionals.',
    },
    {
      kind: 'text',
      heading: 'Start with the rules, not with the code',
      body: 'Write down in plain words what the app must do. These are our rules:\n\n- Every book has an id, a title, an author and a genre. No two books have the same id.\n- A book can be lent to one member at a time.\n- A member can have at most 3 books at home.\n- Only a book that is lent can be given back.\n- Everything is still there after a restart.\n\nEach of these lines will become a few lines of Java, and at least one test. If a rule is not clear in words, it will not be clear in code.',
    },
    {
      kind: 'steps',
      heading: 'From words to classes',
      steps: [
        { title: 'Look for the things', detail: 'Book, genre, member, loan. Ask of each one: is it only data, or does it also have rules?' },
        { title: 'Only data: a record', detail: 'A Book is four values that belong together and do not change. So it is a record.' },
        { title: 'A fixed list of values: an enum', detail: 'There are only a few genres, and a typing mistake such as "Novle" must not be possible.' },
        { title: 'Data with rules: a class', detail: 'The Library keeps the books and the loans. Both are private. You can only change them through methods that check the rules.' },
        { title: 'Leave out what you do not need', detail: 'We know only the name of a member. So a String is enough for now. A Member record can come later, when there is more to know.' },
      ],
    },
    {
      kind: 'code',
      heading: 'The plan: names first',
      language: 'java',
      code: `enum Genre { NOVEL, SCIENCE, HISTORY, CHILDREN }

record Book(String id, String title, String author, Genre genre) {}

interface LibraryPlan {
    void add(Book book);                       // refuses an id that is already used
    Optional<Book> find(String id);            // empty when there is no such book
    List<Book> search(String text);            // part of a title, capitals do not matter

    void lend(String id, String member);       // refuses when a rule says no
    void giveBack(String id);
    Optional<String> borrower(String id);      // empty when the book is on the shelf
}`,
      caption: 'Decide on the names of the methods first, and only then write the code inside. `find` gives an Optional. So whoever calls it has to think about "not found".',
    },
    {
      kind: 'callout',
      tone: 'insight',
      title: 'Refuse first, change after',
      body: 'A method such as `lend` has two parts. First it checks every rule, and throws an exception if one is broken. Only then does it change anything.\n\nSo a refused loan leaves no traces. The library is never half changed.',
    },
    {
      kind: 'trace',
      heading: 'The desk says no',
      intro: 'A very small desk with one rule: a book can be lent only once. Watch the map: a refused loan does not change it.',
      language: 'java',
      code: `import java.util.HashMap;
import java.util.Map;

public class Main {
    static Map<String, String> loans = new HashMap<>();

    static void lend(String id, String member) {
        if (loans.containsKey(id)) {
            throw new IllegalStateException("Book " + id + " is out");
        }
        loans.put(id, member);
    }

    public static void main(String[] args) {
        lend("b1", "Ada");
        try {
            lend("b1", "Bo");
        } catch (IllegalStateException e) {
            System.out.println("Sorry: " + e.getMessage());
        }
        System.out.println(loans);
    }
}`,
      steps: [
        { line: 15, say: 'Ada wants book b1.', vars: { loans: '{}' } },
        { line: 8, say: 'Is b1 already lent? No.', vars: { loans: '{}', id: '"b1"', member: '"Ada"' } },
        { line: 11, say: 'All rules are fine, so now the map changes.', vars: { loans: '{b1=Ada}', id: '"b1"', member: '"Ada"' } },
        { line: 17, say: 'Bo wants the same book.', vars: { loans: '{b1=Ada}' } },
        { line: 8, say: 'Is b1 already lent? Yes.', vars: { loans: '{b1=Ada}', id: '"b1"', member: '"Bo"' } },
        { line: 9, say: 'The method stops here. Line 11 does not run, so the map stays as it is.', vars: { loans: '{b1=Ada}', id: '"b1"', member: '"Bo"' } },
        { line: 19, say: 'main catches the exception and shows its message to the person at the desk.', vars: { loans: '{b1=Ada}' }, out: 'Sorry: Book b1 is out' },
        { line: 21, say: 'Ada still has the book.', vars: { loans: '{b1=Ada}' }, out: '{b1=Ada}' },
      ],
    },
    {
      kind: 'code',
      heading: 'Your own exception',
      language: 'java',
      code: `class LibraryException extends RuntimeException {
    LibraryException(String message) {
        super(message);
    }
}

try {
    throw new LibraryException("Bo already has 3 books");
} catch (LibraryException e) {
    System.out.println(e.getMessage());    // only refusals of our own rules land here
}`,
      caption: 'Why not use a ready-made exception? With your own kind, the app can tell "the rules say no" from a real mistake in the code, such as a NullPointerException.',
    },
    {
      kind: 'code',
      heading: 'Small tools for the labs: enums and maps',
      language: 'java',
      code: `enum Genre { NOVEL, SCIENCE }

Genre genre = Genre.valueOf("NOVEL");         // from a text to a value of the enum
System.out.println("Dune;" + genre);          // Dune;NOVEL: + turns it into text again

Map<String, Integer> pages = new LinkedHashMap<>();
pages.put("Dune", 412);
pages.put("Emma", 474);
System.out.println(pages.values());           // [412, 474]: the values without their keys

List<Integer> copy = List.copyOf(pages.values());   // a copy that nobody can change
pages.remove("Dune");                         // takes out the key and its value
System.out.println(pages);                    // {Emma=474}
System.out.println(copy);                     // [412, 474]`,
      caption: 'valueOf wants exactly the name in the enum, with the same capitals. For any other text it throws an IllegalArgumentException.',
    },
    {
      kind: 'code',
      heading: 'map works on an Optional too',
      language: 'java',
      code: `record Book(String title, int pages) {}

Optional<Book> found = Optional.of(new Book("Dune", 412));
Optional<Book> nothing = Optional.empty();

System.out.println(found.map(Book::title).orElse("not found"));     // Dune
System.out.println(nothing.map(Book::title).orElse("not found"));   // not found`,
      caption: 'When the box is full, map changes what is inside: here from a book to its title. An empty box stays empty. Main uses this in the first lab.',
    },
    {
      kind: 'code',
      heading: 'Saving: one line for each book',
      language: 'java',
      code: `record Book(String id, String title, String author) {}

static void save(List<Book> books, Path file) throws IOException {
    List<String> lines = books.stream()
        .map(b -> b.id() + ";" + b.title() + ";" + b.author())
        .toList();
    Files.write(file, lines);
}

static List<Book> load(Path file) throws IOException {
    if (!Files.exists(file)) return List.of();     // the very first start
    List<Book> books = new ArrayList<>();
    for (String line : Files.readAllLines(file)) {
        String[] parts = line.split(";", -1);
        books.add(new Book(parts[0], parts[1], parts[2]));
    }
    return books;
}`,
      caption: 'Files.write takes a list and puts each item on its own line. The two methods must agree on the [[file format]]: the same parts, in the same order, with the same separator. That is why they belong together in one class.',
    },
    {
      kind: 'callout',
      tone: 'warning',
      title: 'Two traps with split',
      body: '`"b1;Dune;".split(";")` gives only two parts. Java leaves out empty parts at the end. With `split(";", -1)`, you get all three, and the last one is empty text.\n\nThe second trap: a title with a `;` in it would be cut in two. Our Book refuses such a title from the start.',
    },
    {
      kind: 'pipeline',
      heading: 'One day in the library',
      intro: 'Follow one book through the whole app.',
      stages: [
        { name: 'Start', detail: 'The app loads the file. On the first day there is none, so the library is empty.', view: 'library.txt  (no file yet)' },
        { name: 'Add and lend', detail: 'The Library checks its rules and changes its maps. Nothing is in the file yet.', view: 'books: b1 = Dune\nloans: b1 = Ada' },
        { name: 'Save', detail: 'The storage class turns the maps into lines of text.', view: 'library.txt\n  b1;Dune;Frank Herbert;NOVEL;Ada' },
        { name: 'Switch off', detail: 'The program ends. Every variable is gone. The file stays.', view: 'books: gone\nlibrary.txt: still there' },
        { name: 'Load again', detail: 'The next morning, each line becomes a book again, and Ada\'s loan is back.', view: 'books: b1 = Dune\nloans: b1 = Ada' },
      ],
    },
    {
      kind: 'text',
      heading: 'One job for each class',
      body: 'You could put everything into one class. It would work, and after a month nobody would dare to change it.\n\nSo each class gets one job:\n\n- **Book** knows what a correct book is.\n- **Library** knows the lending rules.\n- **Storage** knows the file format.\n- **Reports** answers questions about the library.\n\nA good test for your [[design]]: how many classes must change when one rule changes? The best answer is one.',
    },
    {
      kind: 'steps',
      heading: 'From here to a real backend',
      steps: [
        { title: 'What stays the same', detail: 'The heart of the app: Book, Library, the rules and their tests. Big companies have the same kind of classes, only more of them.' },
        { title: 'The door changes', detail: 'Now, `main` calls your methods. In a real backend, the app runs on a [[server]]. People send a [[request]] from a browser or a phone, and one of your methods answers it.' },
        { title: 'The memory changes', detail: 'A text file is fine for one person. With hundreds of people at once, you use a [[database]]. Only the storage class has to change, because only it knows where the data is.' },
        { title: 'Somebody ties it together', detail: '[[Spring Boot]] does this in many Java teams. It reads annotations on your classes, makes the objects and connects them. You already know that idea: a note, and a reader.' },
        { title: 'What you need next', detail: 'Learn how the web works and how databases work. The Java you have written here comes along.' },
      ],
    },
    {
      kind: 'steps',
      heading: 'Try it on your computer',
      steps: [
        { title: 'Make a Maven project', detail: 'Copy the finished classes from the labs into src/main/java. Put them in a package, such as `library`.' },
        { title: 'Add the tests', detail: 'LibraryTest goes into src/test/java. Run them with `mvn test`, or with the green arrow in your editor.' },
        { title: 'Write a menu', detail: 'In main, read a command with Scanner: add, lend, back, list or quit. Catch LibraryException and show its message. Save after every change.' },
        { title: 'Make it yours', detail: 'Ideas: a date by which a book must be back, a waiting list, or a report with the most active members. Start each one with a rule in words and a test.' },
      ],
    },
    {
      kind: 'summary',
      points: [
        'Write the rules in plain words first. Each rule becomes code and at least one test.',
        'Records hold data. A class with private fields guards the rules.',
        'Check everything first, then change. A refused action changes nothing.',
        'Saving and loading must agree on one file format, so they belong in one class.',
        'A real backend has the same heart, with another door and another memory.',
      ],
    },
  ],
  commonMistakes: [
    { mistake: 'Giving the private map to everybody with a method such as `getLoans()`.', why: 'Then any code can write `getLoans().clear()` and get around all your rules.', fix: 'Offer methods for what others need, such as `borrower(id)`. Or give out a copy with `List.copyOf`.' },
    { mistake: 'Printing "Sorry, not possible" inside `lend` and going on.', why: 'The code that called the method does not notice that the loan was refused.', fix: 'Throw an exception. Let main decide what to show.' },
    { mistake: 'Writing the whole app first and testing it at the end.', why: 'Ten mistakes at once hide each other.', fix: 'Take one rule, write it, test it, then take the next one.' },
  ],
  realWorld: [
    'Lending, booking and renting have the same heart everywhere: hotel rooms, cars, cinema seats. Only the names and the rules differ.',
    'Old bank systems still exchange text files with one line for each payment and a fixed separator, just like yours.',
    'In a job interview, "design a small library" is a well-known task. People want to hear your rules and your reasons, not only see code.',
  ],
  activities: [
    {
      kind: 'java',
      id: 'cake-orders',
      title: 'Warm-Up: Cake Orders on One Line',
      brief: 'A bakery keeps each cake order as one line of text, such as Ada;SMALL;no nuts. Write the two directions: from an order to a line, and back.',
      difficulty: 2,
      xp: 50,
      hints: [
        'For job 1, glue the three values together with `";"` in between. A record gives you its values with `order.name()`, `order.size()` and `order.wish()`.',
        'For job 2: `String[] parts = line.split(";", -1);`. The -1 keeps an empty wish at the end.',
        'The second part is text. `Size.valueOf(parts[1])` makes a Size of it.',
        'The last line of job 2 is `return new Order(parts[0], Size.valueOf(parts[1]), parts[2]);`.',
      ],
      support: [
        { name: 'Size.java', source: 'public enum Size { SMALL, LARGE }\n' },
        { name: 'Order.java', source: 'public record Order(String name, Size size, String wish) {}\n' },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Order order = new Order("Ada", Size.SMALL, "no nuts");
        System.out.println("As a line: " + OrderLine.toLine(order));
        System.out.println("And back: " + OrderLine.fromLine("Bo;LARGE;"));
    }
}
`,
        },
      ],
      starter: [{
        name: 'OrderLine.java',
        source: `public class OrderLine {

    // 1. Make one line from an order: name, size and wish, with a ; in between.
    //    Ada;SMALL;no nuts
    public static String toLine(Order order) {
        return order.name();
    }

    // 2. Make an order from such a line. The wish may be empty: Bo;LARGE;
    public static Order fromLine(String line) {
        return new Order("", Size.SMALL, "");
    }
}
`,
      }],
      solution: [{
        name: 'OrderLine.java',
        source: `public class OrderLine {

    // 1. Make one line from an order: name, size and wish, with a ; in between.
    //    Ada;SMALL;no nuts
    public static String toLine(Order order) {
        return order.name() + ";" + order.size() + ";" + order.wish();
    }

    // 2. Make an order from such a line. The wish may be empty: Bo;LARGE;
    public static Order fromLine(String line) {
        String[] parts = line.split(";", -1);
        return new Order(parts[0], Size.valueOf(parts[1]), parts[2]);
    }
}
`,
      }],
      tests: [
        { id: 't1', description: 'toLine puts the three values on one line', assert: 'Check.same("Cem;LARGE;with a candle", OrderLine.toLine(new Order("Cem", Size.LARGE, "with a candle")))' },
        { id: 't2', description: 'toLine ends with a ; when there is no wish', assert: 'Check.same("Di;SMALL;", OrderLine.toLine(new Order("Di", Size.SMALL, "")))' },
        { id: 't3', description: 'fromLine makes the order again', assert: 'Check.same(new Order("Cem", Size.LARGE, "with a candle"), OrderLine.fromLine("Cem;LARGE;with a candle"))' },
        { id: 't4', description: 'fromLine also works when the wish is empty', assert: 'Check.same(new Order("Di", Size.LARGE, ""), OrderLine.fromLine("Di;LARGE;"))' },
      ],
      solutionAfterAttempts: 3,
    },
    {
      kind: 'java',
      id: 'catalogue',
      title: 'Part 1: The Catalogue',
      brief: 'Build the first half of the app: books with correct data, and a library that can add and find them.',
      difficulty: 3,
      xp: 120,
      hints: [
        'In Book, write a compact constructor: `public Book { ... }`. Check with `isBlank()` and throw an `IllegalArgumentException`.',
        'In `add`, ask `books.containsKey(book.id())` before you call `put`.',
        '`Optional.ofNullable(...)` makes an empty Optional from null. `books.get(id)` gives null when there is no such id.',
        'For `search`, change both the title and the text with `toLowerCase()`, then use `contains` in a filter.',
      ],
      starter: [
        {
          name: 'Book.java',
          source: `public record Book(String id, String title, String author, Genre genre) {

    // 1. Refuse a blank id or a blank title with an IllegalArgumentException.

    // 2. Refuse a ; in the id, the title or the author in the same way.
    //    Later, a ; will separate the parts of a line in our file.

}
`,
        },
        {
          name: 'Library.java',
          source: `import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class Library {
    private final Map<String, Book> books = new LinkedHashMap<>();    // book id -> book

    // 3. Add the book. If its id is already used, throw a LibraryException
    //    and leave the old book where it is.
    public void add(Book book) {
        books.put(book.id(), book);
    }

    // 4. The book with this id, or an empty Optional.
    public Optional<Book> find(String id) {
        return Optional.empty();
    }

    // 5. All books with this text somewhere in the title.
    //    Capital letters make no difference. Keep the order in which they were added.
    public List<Book> search(String text) {
        return List.of();
    }

    // Finished: a copy of all books.
    public List<Book> all() {
        return List.copyOf(books.values());
    }
}
`,
        },
      ],
      solution: [
        { name: 'Book.java', source: BOOK },
        {
          name: 'Library.java',
          source: `import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class Library {
    private final Map<String, Book> books = new LinkedHashMap<>();    // book id -> book

    // 3. Add the book. If its id is already used, throw a LibraryException
    //    and leave the old book where it is.
    public void add(Book book) {
        if (books.containsKey(book.id())) {
            throw new LibraryException("There is already a book with id " + book.id());
        }
        books.put(book.id(), book);
    }

    // 4. The book with this id, or an empty Optional.
    public Optional<Book> find(String id) {
        return Optional.ofNullable(books.get(id));
    }

    // 5. All books with this text somewhere in the title.
    //    Capital letters make no difference. Keep the order in which they were added.
    public List<Book> search(String text) {
        String wanted = text.toLowerCase();
        return books.values().stream()
            .filter(b -> b.title().toLowerCase().contains(wanted))
            .toList();
    }

    // Finished: a copy of all books.
    public List<Book> all() {
        return List.copyOf(books.values());
    }
}
`,
        },
      ],
      support: [
        { name: 'Genre.java', source: GENRE },
        { name: 'LibraryException.java', source: LIBRARY_EXCEPTION },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        Library library = new Library();
        library.add(new Book("b1", "Dune", "Frank Herbert", Genre.NOVEL));
        library.add(new Book("b2", "A Short History of Tea", "Mei Lin", Genre.HISTORY));
        library.add(new Book("b3", "The Tea Party", "Jo Marsh", Genre.CHILDREN));

        System.out.println("b1: " + library.find("b1").map(Book::title).orElse("not found"));
        System.out.println("b9: " + library.find("b9").map(Book::title).orElse("not found"));
        System.out.println("With tea: " + library.search("tea").stream().map(Book::title).toList());
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'A book with a blank id or a blank title is refused', assert: 'Check.throwsA(IllegalArgumentException.class, () -> new Book("  ", "Dune", "F. H.", Genre.NOVEL)) && Check.throwsA(IllegalArgumentException.class, () -> new Book("b1", "", "F. H.", Genre.NOVEL)) && Check.same("Dune", new Book("b1", "Dune", "", Genre.NOVEL).title())' },
        { id: 't2', description: 'A ; in the id, the title or the author is refused', assert: 'Check.throwsA(IllegalArgumentException.class, () -> new Book("b;1", "Dune", "F. H.", Genre.NOVEL)) && Check.throwsA(IllegalArgumentException.class, () -> new Book("b1", "Du;ne", "F. H.", Genre.NOVEL)) && Check.throwsA(IllegalArgumentException.class, () -> new Book("b1", "Dune", "F;H", Genre.NOVEL))' },
        { id: 't3', description: 'A second book with the same id is refused, and the first one stays', assert: '{ var l = new Library(); l.add(new Book("x", "First", "A", Genre.NOVEL)); return Check.throwsA(LibraryException.class, () -> l.add(new Book("x", "Second", "B", Genre.SCIENCE))) && Check.same(1, l.all().size()) && Check.same("First", l.all().get(0).title()); }' },
        { id: 't4', description: 'find gives the book, or an empty Optional', assert: '{ var l = new Library(); var b = new Book("x7", "Stars", "A", Genre.SCIENCE); l.add(b); return Check.same(Optional.of(b), l.find("x7")) && Check.same(Optional.empty(), l.find("x8")); }' },
        { id: 't5', description: 'search finds part of a title, with capital or small letters, in the order of adding', assert: '{ var l = new Library(); l.add(new Book("1", "The Red Boat", "A", Genre.NOVEL)); l.add(new Book("2", "Birds", "Boat", Genre.SCIENCE)); l.add(new Book("3", "Boats and Ships", "C", Genre.HISTORY)); return Check.same(List.of("1", "3"), l.search("bOAt").stream().map(Book::id).toList()) && Check.same(0, l.search("moon").size()); }' },
        { id: 't6', description: 'The whole program prints the three expected lines', assert: 'Check.same("b1: Dune\\nb9: not found\\nWith tea: [A Short History of Tea, The Tea Party]", Check.run("Main"))' },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'java',
      id: 'lending-desk',
      title: 'Part 2: The Lending Desk',
      brief: 'The catalogue is finished. Now add the lending rules. Refuse with a LibraryException, and change nothing when you refuse.',
      difficulty: 4,
      xp: 130,
      hints: [
        'Write `loansOf` and `borrower` first. They are short, and `lend` can use `loansOf`.',
        'In `lend`, check three things before the last line: does the book exist, is it free, and does the member have fewer than MAX_LOANS books?',
        '`loans.containsKey(id)` tells you whether a book is lent. The value in the map is the member.',
        'The member already has 3 books, and wants one more. So refuse when `loansOf(member) >= MAX_LOANS`.',
      ],
      starter: [{
        name: 'Library.java',
        source: `import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public class Library {
    public static final int MAX_LOANS = 3;

    private final Map<String, Book> books = new LinkedHashMap<>();    // book id -> book
    private final Map<String, String> loans = new LinkedHashMap<>();  // book id -> member

    /* ---- The catalogue from part 1: finished ---- */

    public void add(Book book) {
        if (books.containsKey(book.id())) {
            throw new LibraryException("There is already a book with id " + book.id());
        }
        books.put(book.id(), book);
    }

    public Optional<Book> find(String id) {
        return Optional.ofNullable(books.get(id));
    }

    public List<Book> search(String text) {
        String wanted = text.toLowerCase();
        return books.values().stream()
            .filter(b -> b.title().toLowerCase().contains(wanted))
            .toList();
    }

    public List<Book> all() {
        return List.copyOf(books.values());
    }

    /* ---- The lending desk: your part ---- */

    // 1. How many books does this member have now?
    public long loansOf(String member) {
        return 0;
    }

    // 2. Who has this book? Empty when nobody has it.
    public Optional<String> borrower(String id) {
        return Optional.empty();
    }

    public void lend(String id, String member) {
        // Finished: the name must be usable.
        if (member.isBlank() || member.contains(";")) {
            throw new LibraryException("This is not a member name: " + member);
        }
        // 3. Refuse with a LibraryException:
        //    - an id that is not in the library
        //    - a book that somebody already has
        //    - a member who already has MAX_LOANS books

        // 4. Remember the loan.
    }

    // 5. The book comes back. Refuse with a LibraryException if nobody has it.
    public void giveBack(String id) {
    }
}
`,
      }],
      solution: [{ name: 'Library.java', source: LIBRARY }],
      support: [
        { name: 'Book.java', source: BOOK },
        { name: 'Genre.java', source: GENRE },
        { name: 'LibraryException.java', source: LIBRARY_EXCEPTION },
        {
          name: 'Main.java',
          source: `public class Main {
    static Library library = new Library();

    static void tryToLend(String id, String member) {
        try {
            library.lend(id, member);
            System.out.println(member + " takes " + id);
        } catch (LibraryException e) {
            System.out.println("Sorry: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        for (int i = 1; i <= 5; i++) {
            library.add(new Book("b" + i, "Book number " + i, "Somebody", Genre.NOVEL));
        }
        tryToLend("b1", "Ada");
        tryToLend("b1", "Bo");       // Ada has it
        tryToLend("b2", "Ada");
        tryToLend("b3", "Ada");
        tryToLend("b4", "Ada");      // that would be four
        tryToLend("b9", "Bo");       // no such book
        System.out.println("Ada has " + library.loansOf("Ada") + " books");
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'After lending, borrower and loansOf know about it', assert: '{ var l = new Library(); l.add(new Book("p", "P", "A", Genre.NOVEL)); l.add(new Book("q", "Q", "A", Genre.NOVEL)); l.lend("p", "Zoe"); return Check.same(Optional.of("Zoe"), l.borrower("p")) && Check.same(Optional.empty(), l.borrower("q")) && Check.same(1, l.loansOf(new String("Zoe"))) && Check.same(0, l.loansOf("Max")); }' },
        { id: 't2', description: 'A book that is not in the library is refused, and nothing is remembered', assert: '{ var l = new Library(); return Check.throwsA(LibraryException.class, () -> l.lend("nope", "Zoe")) && Check.same(0, l.loansOf("Zoe")) && Check.same(Optional.empty(), l.borrower("nope")); }' },
        { id: 't3', description: 'A book that somebody has is refused, and stays with the first member', assert: '{ var l = new Library(); l.add(new Book("p", "P", "A", Genre.NOVEL)); l.lend("p", "Zoe"); return Check.throwsA(LibraryException.class, () -> l.lend("p", "Max")) && Check.same(Optional.of("Zoe"), l.borrower("p")); }' },
        { id: 't4', description: 'A member can have three books, and the fourth is refused', assert: '{ var l = new Library(); for (String s : List.of("a", "b", "c", "d")) l.add(new Book(s, s, "A", Genre.NOVEL)); l.lend("a", "Zoe"); l.lend("b", "Zoe"); l.lend("c", "Zoe"); return Check.throwsA(LibraryException.class, () -> l.lend("d", "Zoe")) && Check.same(3, l.loansOf("Zoe")) && Check.same(Optional.empty(), l.borrower("d")); }' },
        { id: 't5', description: 'After giving a book back, somebody else can take it, and the member can borrow again', assert: '{ var l = new Library(); for (String s : List.of("a", "b", "c", "d")) l.add(new Book(s, s, "A", Genre.NOVEL)); l.lend("a", "Zoe"); l.lend("b", "Zoe"); l.lend("c", "Zoe"); l.giveBack("a"); if (!Check.same(Optional.empty(), l.borrower("a"))) return false; l.lend("a", "Max"); l.lend("d", "Zoe"); return Check.same(Optional.of("Max"), l.borrower("a")) && Check.same(3, l.loansOf("Zoe")); }' },
        { id: 't6', description: 'Giving back a book that nobody has is refused', assert: '{ var l = new Library(); l.add(new Book("p", "P", "A", Genre.NOVEL)); return Check.throwsA(LibraryException.class, () -> l.giveBack("p")) && Check.throwsA(LibraryException.class, () -> l.giveBack("nope")); }' },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'java',
      id: 'keep-and-report',
      title: 'Part 3: Save, Load and Report',
      brief: 'Library is finished. Write Storage, which keeps it in a text file, and Reports, which answers two questions with streams.',
      difficulty: 4,
      xp: 140,
      hints: [
        'For the last part of a line, use `library.borrower(book.id()).orElse("")`.',
        'In load, use `line.split(";", -1)`. Without the -1, the empty last part of a book on the shelf is lost.',
        'A text becomes a genre with `Genre.valueOf(parts[3])`. If parts[4] is not empty, call `library.lend`.',
        'Reports: filter with `library.borrower(b.id()).isPresent()`. For the counts, use `Collectors.groupingBy(Book::genre, Collectors.counting())`.',
      ],
      starter: [
        {
          name: 'Storage.java',
          source: `import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

public class Storage {

    // 1. Write one line for each book, in this format:
    //      id;title;author;genre;member
    //    The last part is empty when nobody has the book:
    //      b1;Dune;Frank Herbert;NOVEL;Ada
    //      b2;Birds;Mei Lin;SCIENCE;
    public static void save(Library library, Path file) throws IOException {
        List<String> lines = new ArrayList<>();
        Files.write(file, lines);
    }

    // 2. Read the file and build the library again, with its loans.
    //    If there is no file, give back an empty library.
    public static Library load(Path file) throws IOException {
        return new Library();
    }
}
`,
        },
        {
          name: 'Reports.java',
          source: `import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class Reports {

    // 3. The titles of all books that somebody has, in alphabetical order.
    public static List<String> titlesOnLoan(Library library) {
        return List.of();
    }

    // 4. How many books are there of each genre? Leave out genres without books.
    public static Map<Genre, Long> countByGenre(Library library) {
        return Map.of();
    }
}
`,
        },
      ],
      solution: [
        {
          name: 'Storage.java',
          source: `import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

public class Storage {

    // 1. Write one line for each book, in this format:
    //      id;title;author;genre;member
    //    The last part is empty when nobody has the book:
    //      b1;Dune;Frank Herbert;NOVEL;Ada
    //      b2;Birds;Mei Lin;SCIENCE;
    public static void save(Library library, Path file) throws IOException {
        List<String> lines = new ArrayList<>();
        for (Book book : library.all()) {
            String member = library.borrower(book.id()).orElse("");
            lines.add(book.id() + ";" + book.title() + ";" + book.author() + ";" + book.genre() + ";" + member);
        }
        Files.write(file, lines);
    }

    // 2. Read the file and build the library again, with its loans.
    //    If there is no file, give back an empty library.
    public static Library load(Path file) throws IOException {
        Library library = new Library();
        if (!Files.exists(file)) {
            return library;
        }
        for (String line : Files.readAllLines(file)) {
            String[] parts = line.split(";", -1);
            library.add(new Book(parts[0], parts[1], parts[2], Genre.valueOf(parts[3])));
            if (!parts[4].isEmpty()) {
                library.lend(parts[0], parts[4]);
            }
        }
        return library;
    }
}
`,
        },
        {
          name: 'Reports.java',
          source: `import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

public class Reports {

    // 3. The titles of all books that somebody has, in alphabetical order.
    public static List<String> titlesOnLoan(Library library) {
        return library.all().stream()
            .filter(b -> library.borrower(b.id()).isPresent())
            .map(Book::title)
            .sorted()
            .toList();
    }

    // 4. How many books are there of each genre? Leave out genres without books.
    public static Map<Genre, Long> countByGenre(Library library) {
        return library.all().stream()
            .collect(Collectors.groupingBy(Book::genre, Collectors.counting()));
    }
}
`,
        },
      ],
      support: [
        { name: 'Library.java', source: LIBRARY },
        { name: 'Book.java', source: BOOK },
        { name: 'Genre.java', source: GENRE },
        { name: 'LibraryException.java', source: LIBRARY_EXCEPTION },
        {
          name: 'Main.java',
          source: `import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class Main {
    public static void main(String[] args) throws IOException {
        Path file = Path.of("library.txt");
        Library library = new Library();
        library.add(new Book("b1", "Dune", "Frank Herbert", Genre.NOVEL));
        library.add(new Book("b2", "Birds", "Mei Lin", Genre.SCIENCE));
        library.add(new Book("b3", "Atlas of Clouds", "Mei Lin", Genre.SCIENCE));
        library.lend("b1", "Ada");
        library.lend("b3", "Bo");

        Storage.save(library, file);
        System.out.println(Files.readString(file));

        Library nextDay = Storage.load(file);
        System.out.println("Books: " + nextDay.all().size());
        System.out.println("On loan: " + Reports.titlesOnLoan(nextDay));
        System.out.println("Science books: " + Reports.countByGenre(nextDay).get(Genre.SCIENCE));
    }
}
`,
        },
      ],
      tests: [
        { id: 't1', description: 'save writes one line for each book, in the agreed format', assert: '{ var l = new Library(); l.add(new Book("k1", "Rain", "Ann Bee", Genre.HISTORY)); l.add(new Book("k2", "Snow", "", Genre.CHILDREN)); l.lend("k1", "Zoe"); var f = java.nio.file.Path.of("check-1.txt"); Storage.save(l, f); return Check.same(List.of("k1;Rain;Ann Bee;HISTORY;Zoe", "k2;Snow;;CHILDREN;"), java.nio.file.Files.readAllLines(f)); }' },
        { id: 't2', description: 'load builds the same books again, in the same order', assert: '{ var f = java.nio.file.Path.of("check-2.txt"); java.nio.file.Files.write(f, List.of("k2;Snow;Cy;CHILDREN;", "k1;Rain;Ann Bee;HISTORY;Zoe")); var l = Storage.load(f); return Check.same(List.of(new Book("k2", "Snow", "Cy", Genre.CHILDREN), new Book("k1", "Rain", "Ann Bee", Genre.HISTORY)), l.all()); }' },
        { id: 't3', description: 'load brings the loans back, and only those', assert: '{ var f = java.nio.file.Path.of("check-3.txt"); java.nio.file.Files.write(f, List.of("k2;Snow;Cy;CHILDREN;", "k1;Rain;Ann Bee;HISTORY;Zoe")); var l = Storage.load(f); return Check.same(Optional.of("Zoe"), l.borrower("k1")) && Check.same(Optional.empty(), l.borrower("k2")) && Check.same(1, l.loansOf("Zoe")); }' },
        { id: 't4', description: 'Without a file, load gives an empty library', assert: 'Check.same(0, Storage.load(java.nio.file.Path.of("no-such-file.txt")).all().size())' },
        { id: 't5', description: 'titlesOnLoan gives the lent titles in alphabetical order', assert: '{ var l = new Library(); int i = 0; for (String t : List.of("Wind", "Ash", "Moss", "Bark")) l.add(new Book("" + i++, t, "A", Genre.SCIENCE)); l.lend("0", "Zoe"); l.lend("2", "Max"); l.lend("3", "Max"); return Check.same(List.of("Bark", "Moss", "Wind"), Reports.titlesOnLoan(l)); }' },
        { id: 't6', description: 'countByGenre counts the books of each genre', assert: '{ var l = new Library(); int i = 0; for (Genre g : List.of(Genre.NOVEL, Genre.SCIENCE, Genre.NOVEL, Genre.NOVEL)) l.add(new Book("" + i++, "T", "A", g)); return Check.same(Map.of(Genre.NOVEL, 3L, Genre.SCIENCE, 1L), Reports.countByGenre(l)); }' },
      ],
      solutionAfterAttempts: 4,
    },
    {
      kind: 'java',
      id: 'prove-it',
      title: 'Part 4: Prove the Rules',
      brief: 'The app works. Now write the tests that keep it working. They must pass with this Library, and fail when somebody breaks a rule. As before, a small copy of JUnit runs them.',
      difficulty: 4,
      xp: 140,
      hints: [
        'For a refusal: `assertThrows(LibraryException.class, () -> library.lend("b1", "Bo"));`',
        'The limit has two sides. Test that a third book is fine, and that a fourth is refused.',
        'For step 5, lend a book, give it back, and check that `library.borrower("b1")` is empty.',
        '`assertEquals(Optional.of("Ada"), library.borrower("b1"))` checks who has a book. `assertTrue(library.borrower("b1").isEmpty())` checks that nobody has it.',
      ],
      starter: [{
        name: 'LibraryTest.java',
        source: `import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class LibraryTest {
    private Library library;

    // Every test starts with a new library with five books: b1 to b5.
    @BeforeEach
    void fillTheShelves() {
        library = new Library();
        for (int i = 1; i <= 5; i++) {
            library.add(new Book("b" + i, "Book number " + i, "Somebody", Genre.NOVEL));
        }
    }

    // 1. An example: this test is finished.
    @Test
    void lentBookIsWithTheMember() {
        library.lend("b1", "Ada");
        assertEquals(Optional.of("Ada"), library.borrower("b1"));
    }

    // 2. A book that is not in the library cannot be lent.

    // 3. A book that Ada has cannot be lent to Bo.

    // 4. A member can have three books, but not four.

    // 5. After giving a book back, nobody has it.

    // 6. A book that nobody has cannot be given back.

}
`,
      }],
      solution: [{
        name: 'LibraryTest.java',
        source: `import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class LibraryTest {
    private Library library;

    // Every test starts with a new library with five books: b1 to b5.
    @BeforeEach
    void fillTheShelves() {
        library = new Library();
        for (int i = 1; i <= 5; i++) {
            library.add(new Book("b" + i, "Book number " + i, "Somebody", Genre.NOVEL));
        }
    }

    // 1. An example: this test is finished.
    @Test
    void lentBookIsWithTheMember() {
        library.lend("b1", "Ada");
        assertEquals(Optional.of("Ada"), library.borrower("b1"));
    }

    // 2. A book that is not in the library cannot be lent.
    @Test
    void unknownBookIsRefused() {
        assertThrows(LibraryException.class, () -> library.lend("b99", "Ada"));
    }

    // 3. A book that Ada has cannot be lent to Bo.
    @Test
    void lentBookIsRefused() {
        library.lend("b1", "Ada");
        assertThrows(LibraryException.class, () -> library.lend("b1", "Bo"));
        assertEquals(Optional.of("Ada"), library.borrower("b1"));
    }

    // 4. A member can have three books, but not four.
    @Test
    void thirdBookIsFine() {
        library.lend("b1", "Ada");
        library.lend("b2", "Ada");
        library.lend("b3", "Ada");
        assertEquals(3, library.loansOf("Ada"));
    }

    @Test
    void fourthBookIsRefused() {
        library.lend("b1", "Ada");
        library.lend("b2", "Ada");
        library.lend("b3", "Ada");
        assertThrows(LibraryException.class, () -> library.lend("b4", "Ada"));
    }

    // 5. After giving a book back, nobody has it.
    @Test
    void returnedBookIsFree() {
        library.lend("b1", "Ada");
        library.giveBack("b1");
        assertTrue(library.borrower("b1").isEmpty());
    }

    // 6. A book that nobody has cannot be given back.
    @Test
    void freeBookCannotBeGivenBack() {
        assertThrows(LibraryException.class, () -> library.giveBack("b1"));
    }
}
`,
      }],
      support: [
        { name: 'Library.java', source: LIBRARY },
        { name: 'Book.java', source: BOOK },
        { name: 'Genre.java', source: GENRE },
        { name: 'LibraryException.java', source: LIBRARY_EXCEPTION },
        {
          name: 'Main.java',
          source: `public class Main {
    public static void main(String[] args) {
        TestRunner.run(LibraryTest.class);
    }
}
`,
        },
        ...JUNIT,
        broken(LIBRARY, 'Library', '1', '!books.containsKey(id)', 'false'),
        broken(LIBRARY, 'Library', '2', 'if (loans.containsKey(id))', 'if (false)'),
        broken(LIBRARY, 'Library', '3', '>= MAX_LOANS', '> MAX_LOANS'),
        broken(LIBRARY, 'Library', '4', '>= MAX_LOANS', '>= MAX_LOANS - 1'),
        broken(LIBRARY, 'Library', '5', 'loans.remove(id);', ''),
        broken(LIBRARY, 'Library', '6', '!loans.containsKey(id)', 'false'),
      ],
      tests: [
        { id: 't1', description: 'All your tests pass with the correct Library', assert: `${allPass('LibraryTest')} && Check.same("at least 1 test", TestRunner.count(LibraryTest.class) >= 1 ? "at least 1 test" : "no tests")` },
        { id: 't2', description: 'Your tests notice when an unknown book can be lent', assert: notices('LibraryTest', 'Library', '1') },
        { id: 't3', description: 'Your tests notice when Bo can take a book that Ada has', assert: notices('LibraryTest', 'Library', '2') },
        { id: 't4', description: 'Your tests notice when a fourth book is allowed', assert: notices('LibraryTest', 'Library', '3') },
        { id: 't5', description: 'Your tests notice when a third book is refused', assert: notices('LibraryTest', 'Library', '4') },
        { id: 't6', description: 'Your tests notice when a book that came back still counts as lent', assert: notices('LibraryTest', 'Library', '5') },
        { id: 't7', description: 'Your tests notice when a book that nobody has can be given back', assert: notices('LibraryTest', 'Library', '6') },
      ],
      solutionAfterAttempts: 4,
      timeoutMs: 10000,
    },
    {
      kind: 'match',
      id: 'which-class',
      title: 'Which Class Changes?',
      brief: 'The library has new wishes. Drop each wish on the class that has to change first.',
      difficulty: 3,
      xp: 70,
      hints: ['Is it about the data of a book, a rule, the file or a question?', 'Every class has one job.'],
      targets: [
        { id: 'book', label: 'Book', detail: 'What a correct book is' },
        { id: 'library', label: 'Library', detail: 'The lending rules' },
        { id: 'storage', label: 'Storage', detail: 'The file format' },
        { id: 'reports', label: 'Reports', detail: 'Questions and answers' },
      ],
      cards: [
        { id: 'c1', label: 'Members may now take five books home', targetId: 'library', wrongFeedback: 'This is a lending rule. MAX_LOANS is in Library.' },
        { id: 'c2', label: 'The parts of a line should have a tab between them', targetId: 'storage', wrongFeedback: 'Only Storage knows what a line in the file looks like.' },
        { id: 'c3', label: 'Refuse a book without an author', targetId: 'book', wrongFeedback: 'This is about what a correct book is, so its own constructor checks it.' },
        { id: 'c4', label: 'Show the author with the most books', targetId: 'reports', wrongFeedback: 'This is a new question about data that is already there.' },
        { id: 'c5', label: 'The file should be kept as a backup before each save', targetId: 'storage', wrongFeedback: 'Everything about the file belongs in Storage.' },
        { id: 'c6', label: 'Nobody can borrow in the first week of January', targetId: 'library', wrongFeedback: 'When a loan is allowed is a lending rule.' },
      ],
    },
    {
      kind: 'quiz',
      id: 'quiz',
      title: 'Think Like a Designer',
      brief: 'Decide where things belong, and what your code does when it is refused.',
      difficulty: 3,
      xp: 100,
      hints: ['Refuse first, change after.', 'One job for each class.'],
      passThreshold: 0.75,
      questions: [
        {
          id: 'q1', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `static void enter(List<String> guests, String name) {
    if (guests.size() >= 2) throw new IllegalStateException("full");
    guests.add(name);
}

List<String> guests = new ArrayList<>();
for (String name : List.of("Ada", "Bo", "Cem", "Di")) {
    try {
        enter(guests, name);
    } catch (IllegalStateException e) {
        System.out.print(e.getMessage() + " ");
    }
}
System.out.println(guests.size());`,
          accept: ['full full 2'], explanation: 'Ada and Bo fit in. Cem and Di are both refused before anything changes, so there are still two guests.',
        },
        {
          id: 'q2', type: 'fill', style: 'predict-output', prompt: 'What does this print?', codeLanguage: 'java',
          code: `String line = "b2;Birds;";
System.out.println(line.split(";").length + " " + line.split(";", -1).length);`,
          accept: ['2 3'], explanation: 'Without the -1, Java leaves out the empty part at the end. With it, you get b2, Birds and an empty text.',
        },
        {
          id: 'q3', type: 'choice', style: 'code-reading', prompt: 'What is wrong with this method?', codeLanguage: 'java',
          code: `void lend(String id, String member) {
    loans.put(id, member);
    if (!books.containsKey(id)) {
        throw new LibraryException("No such book: " + id);
    }
}`,
          options: [
            { id: 'a', text: 'It should print the message, not throw it', feedback: 'Then the caller would not notice that the loan was refused.' },
            { id: 'b', text: 'It changes the map before it checks the rule' },
            { id: 'c', text: 'Nothing: the exception undoes the change', feedback: 'An exception never undoes anything. The wrong loan stays in the map.' },
          ],
          correct: ['b'], explanation: 'The loan is already in the map when the method refuses it. Check first, then change.',
        },
        {
          id: 'q4', type: 'choice', style: 'concept', prompt: 'Why does `find` give an Optional and not null?',
          options: [
            { id: 'a', text: 'Because a Map cannot hold null', feedback: 'Some maps can. The point is what the caller sees.' },
            { id: 'b', text: 'Because an Optional makes the search faster', feedback: 'It has no effect on the speed that matters here.' },
            { id: 'c', text: 'So that the caller sees from the type that a book may be missing' },
          ],
          correct: ['c'], explanation: 'Nobody has to remember that null is possible. The type says it, and the caller has to deal with it.',
        },
        {
          id: 'q5', type: 'choice', style: 'scenario', prompt: 'Next year, the data moves from a text file to a database. Which class should change most?',
          options: [
            { id: 'a', text: 'Storage' },
            { id: 'b', text: 'Library', feedback: 'The lending rules stay the same, wherever the data is kept.' },
            { id: 'c', text: 'Book', feedback: 'A book is still an id, a title, an author and a genre.' },
            { id: 'd', text: 'All of them equally', feedback: 'That would be a sign that the jobs are mixed up. Here only one class knows the file.' },
          ],
          correct: ['a'], explanation: 'Only Storage knows where and how the data is kept. That is the reward for giving each class one job.',
        },
        {
          id: 'q6', type: 'choice', style: 'scenario', prompt: 'All your tests are green. Then somebody changes `>= MAX_LOANS` to `> MAX_LOANS`, and they are still green. What does that tell you?',
          options: [
            { id: 'a', text: 'The change is fine', feedback: 'Now a member can take four books. That breaks a rule.' },
            { id: 'b', text: 'JUnit has a mistake', feedback: 'JUnit only checks what you ask it to check.' },
            { id: 'c', text: 'The compiler will find it', feedback: 'Both versions are correct Java. The compiler does not know your rules.' },
            { id: 'd', text: 'A test for the fourth book is missing' },
          ],
          correct: ['d'], explanation: 'No test looks at this edge. Add one that tries to lend a fourth book.',
        },
      ],
    },
  ],
  masteryRequires: ['lending-desk', 'keep-and-report', 'prove-it', 'quiz'],
};

export const javaProjectsLessons: Record<string, Lesson> = {
  'java.lambdas-streams': lambdasStreams,
  'java.annotations': annotations,
  'java.maven': maven,
  'java.junit': junit,
  'java.library-app': libraryApp,
};
