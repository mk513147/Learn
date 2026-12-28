import type { Concept } from '../concepts';

/**
 * The Java module. `java` patterns are matched against Java code, and `javaWords`
 * against explanatory text, in the Java lessons only: words such as "interface"
 * and "record" mean something else in the other modules.
 */
export const javaConcepts: Concept[] = [
  /* install */
  { id: 'jdk', label: 'JDK', taughtIn: 'java.setup', plain: 'The Java Development Kit: everything you need to build and run Java programs.', prose: [/\bJDK\b/] },
  { id: 'jvm', label: 'JVM', taughtIn: 'java.first-program', plain: 'The Java Virtual Machine: the program that runs your built Java code.', prose: [/\bJVM\b/, /\bJava Virtual Machine\b/i] },
  /* first program */
  { id: 'java-print', label: 'System.out.println', taughtIn: 'java.first-program', plain: 'The Java instruction that prints one line.', java: [/\bSystem\.out\b/] },
  { id: 'java-main', label: 'the main method', taughtIn: 'java.first-program', plain: 'The place where a Java program starts.', java: [/\bvoid main\b/], javaWords: [/\bmain method\b/i] },
  /* variables */
  { id: 'java-types', label: 'Java types', taughtIn: 'java.variables', plain: 'Every Java variable has a type, such as int or String, which says what it can hold.', java: [/\b(int|double|long|boolean|char|var|float|byte|short)\s+\w+\s*[=;:]/, /\bString\s+\w+\s*[=;:]/, /\((int|double|long|char)\)/], javaWords: [/\btype inference\b/i] },
  { id: 'java-final', label: 'final', taughtIn: 'java.variables', plain: 'A final variable gets its value once and keeps it.', java: [/\bfinal\b/] },
  { id: 'java-casting', label: 'cast', taughtIn: 'java.variables', plain: 'A cast turns a value into another type, such as (int) 3.9, which gives 3.', java: [/\((int|double|long|char)\)\s*[\w(]/], javaWords: [/\bcast(s|ing)?\b/i] },
  /* text and input */
  { id: 'java-string-methods', label: 'text methods', taughtIn: 'java.text-input', plain: 'Ready-made actions on text, such as length() and toUpperCase().', java: [/\.(length|equals|equalsIgnoreCase|charAt|substring|toUpperCase|toLowerCase|contains|strip|trim|formatted|isBlank|indexOf|split|repeat)\(/, /\bString\.(format|valueOf|join)\(/, /"""/] },
  { id: 'java-input', label: 'Scanner', taughtIn: 'java.text-input', plain: 'Scanner reads what the person types.', java: [/\bScanner\b/, /\bIO\.readln\b/, /\bInteger\.parseInt\b/] },
  { id: 'java-import', label: 'import', taughtIn: 'java.text-input', plain: 'A line at the top of a file that says where a ready-made class comes from.', java: [/^\s*import\b/m] },
  /* flow */
  { id: 'java-flow', label: 'Java conditions and loops', taughtIn: 'java.flow', java: [/\b(if|else|for|while|do|switch|case|break|continue)\b(?!\s*:)/] },
  { id: 'java-arrays', label: 'Java arrays', taughtIn: 'java.flow', plain: 'A fixed row of values of the same type, such as int[] scores.', java: [/\b(int|double|long|boolean|char)\[\]/, /\bString\[\](?!\s*args)/, /\bnew \w+\[/, /\bArrays\./] },
  /* methods */
  { id: 'java-methods', label: 'your own methods', taughtIn: 'java.methods', plain: 'A named piece of work inside a class. It is what JavaScript calls a function.', java: [/\breturn\b/, /\bstatic\s+(?!void main\b)[\w<>[\]]+\s+\w+\(/], javaWords: [/\boverload(s|ed|ing)?\b/i, /\breturn types?\b/i] },
  /* classes */
  { id: 'java-classes', label: 'your own classes', taughtIn: 'java.classes', plain: 'A class is a plan. Each object made from it has its own copy of the fields.', java: [/\bnew\s+(?!Scanner\b|int\b|double\b|String\b|boolean\b|char\b|long\b)[A-Z]\w*/, /\bthis\b/], javaWords: [/\binstances?\b/i, /\bfields?\b/i] },
  { id: 'java-constructors', label: 'constructor', taughtIn: 'java.constructors', plain: 'The code that runs when you write new. It gives every field its first value.', java: [/\bthis\(/], javaWords: [/\bconstructors?\b/i] },
  { id: 'java-private', label: 'private data', taughtIn: 'java.constructors', plain: 'A private field can only be used inside its own class.', java: [/\bprivate\b/], javaWords: [/\bencapsulat\w*/i, /\b(getters?|setters?)\b/i] },
  { id: 'java-interfaces', label: 'interface', taughtIn: 'java.interfaces', plain: 'A list of methods that a class promises to have.', java: [/(?<!@)\binterface\b/, /\bimplements\b/, /@Override\b/], javaWords: [/\binterfaces?\b/i, /\bpolymorphi\w*/i] },
  { id: 'java-inheritance', label: 'inheritance', taughtIn: 'java.inheritance', plain: 'A class that extends another one starts with everything the other one has.', java: [/\bclass \w+ extends\b/, /\bsuper\b/, /\babstract\b/, /\bprotected\b/, /\b(sealed|permits)\b/], javaWords: [/\binherit\w*/i, /\bsubclass(es)?\b/i, /\bsuperclass(es)?\b/i, /\babstract class(es)?\b/i] },
  { id: 'java-records', label: 'record', taughtIn: 'java.records-enums', plain: 'A short class for plain data. Its values are set once and never change.', java: [/\brecord\s+\w/, /^record$/], javaWords: [/\brecords\b/i, /\ba record\b/i] },
  { id: 'java-enums', label: 'enum', taughtIn: 'java.records-enums', plain: 'A type with a fixed list of possible values.', java: [/\benum\b/], javaWords: [/\benums?\b/i] },
  /* data */
  { id: 'java-collections', label: 'lists, sets and maps', taughtIn: 'java.collections', plain: 'Ready-made containers: List keeps order, Set has no duplicates, Map finds a value by its key.', java: [/\b(Array|Linked)?List\b/, /\b(Hash|Tree|LinkedHash)?(Map|Set)\b/, /\bCollections\b/, /\bIterator\b/], javaWords: [/\b(HashMap|ArrayList|HashSet)\b/] },
  { id: 'java-generics', label: 'your own generic types', taughtIn: 'java.generics', plain: 'A class or method with a blank for a type, written <T>.', java: [/<[A-Z](,\s*[A-Z])*(\s+extends\b[^>]*)?>/, /<\?/], javaWords: [/\bbounded types?\b/i, /\bwildcards?\b/i] },
  { id: 'java-hash-code', label: 'equals and hashCode', taughtIn: 'java.equality', plain: 'equals says whether two objects count as the same. hashCode gives equal objects the same number.', java: [/\bhashCode\b/, /\bequals\(Object\b/, /\bObjects\.(equals|hash)\b/], javaWords: [/\bhash codes?\b/i] },
  { id: 'java-sorting', label: 'Comparable and Comparator', taughtIn: 'java.equality', plain: 'Two ways to say which of two objects comes first.', java: [/\bComparable\b/, /\bcompareTo\b/, /\bComparator\b/], javaWords: [/\bcomparators?\b/i, /\bnatural order\b/i] },
  { id: 'java-optional', label: 'Optional', taughtIn: 'java.null-optional', plain: 'A box that holds one value or is empty, so a missing value cannot be forgotten.', java: [/\bOptional\b/], javaWords: [/\bOptional\b/] },
  { id: 'java-exceptions', label: 'Java exceptions', taughtIn: 'java.exceptions-files', plain: 'An object that describes a problem. Throwing it stops the normal steps until something catches it.', java: [/\b(try|catch|finally|throw|throws)\b/], javaWords: [/\bchecked exceptions?\b/i, /\btry-with-resources\b/i] },
  { id: 'java-files', label: 'Files and Path', taughtIn: 'java.exceptions-files', plain: 'Path is the place of a file. Files reads and writes it.', java: [/\bFiles\./, /\bPath\b/] },
  { id: 'java-lambdas', label: 'lambda', taughtIn: 'java.lambdas-streams', plain: 'A small method without a name that you can hand to other code, such as x -> x + 1.', java: [/^(?!.*\b(case|default)\b).*(?<!-)->/m, /\w::\w/], javaWords: [/\blambdas?\b/i, /\bmethod references?\b/i, /\bfunctional interfaces?\b/i] },
  { id: 'java-streams', label: 'stream', taughtIn: 'java.lambdas-streams', plain: 'A line of steps, such as filter and map, that the items of a list go through.', java: [/\.stream\(\)/, /\bStream\b/, /\bCollectors\b/], javaWords: [/\bstreams?\b/i] },
  { id: 'java-annotations', label: 'annotation', taughtIn: 'java.annotations', plain: 'A note that starts with @. Java or another tool reads it and acts on it.', java: [/@(?!Override\b|interface\b)[A-Z]\w*/, /@interface\b/], javaWords: [/\bannotat\w*/i] },
  { id: 'java-reflection', label: 'reflection', taughtIn: 'java.annotations', plain: 'Java code that looks at other classes while the program runs.', java: [/\bgetDeclared\w+\(/, /\bisAnnotationPresent\b/], javaWords: [/\breflection\b/i] },
  /* projects */
  { id: 'java-packages', label: 'package', taughtIn: 'java.maven', plain: 'A folder for classes that belong together. Its name is part of the full name of each class.', java: [/^\s*package\s+\w/m] },
  { id: 'maven', label: 'Maven', taughtIn: 'java.maven', plain: 'A tool that builds a Java project and downloads the code of others that it uses.', prose: [/\bMaven\b/, /\bpom\.xml\b/, /\bGradle\b/] },
  { id: 'jar', label: 'JAR file', taughtIn: 'java.maven', plain: 'One file with the built classes of a Java project inside.', prose: [/\bJARs?\b/, /\.jar\b/], javaWords: [/\bjars?\b/i] },
  { id: 'junit', label: 'JUnit', taughtIn: 'java.junit', plain: 'The library most Java projects use to write tests.', prose: [/\bJUnit\b/], java: [/@Test\b/, /\bassert(Equals|True|False|Throws|All|Null|NotNull)\b/] },
];
