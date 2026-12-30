
# get-property
<p align="center">
	<a href="https://typescriptlang.org">
		<img alt="TypeScript" src="https://badgen.net/badge/icon/typescript?icon=typescript&label">
	</a>
	<a href="https://github.com/webKrafters/get-property/actions">
		<img alt="GitHub Workflow Status" src="https://img.shields.io/github/actions/workflow/status/webKrafters/get-property/test.yml">
	</a>
	<a href="https://coveralls.io/github/webKrafters/get-property">
		<img alt="coverage" src="https://img.shields.io/coveralls/github/webKrafters/get-property">
	</a>
	<img alt="NPM" src="https://img.shields.io/npm/l/@webkrafters/get-property">
	<img alt="Maintenance" src="https://img.shields.io/maintenance/yes/2032">
	<img src="https://img.shields.io/badge/minzipped size-1.41%20kB-blue"
		alt="minzipped size"
		data-src="https://img.shields.io/badge/minzipped size-{wk-badge-encode-size}-blue"
	>
	<a href="https://www.npmjs.com/package/@webKrafters/get-property">
		<img alt="Downloads" src="https://img.shields.io/npm/dt/@webkrafters/get-property.svg">
	</a>
	<img alt="GitHub package.json version" src="https://img.shields.io/github/package-json/v/webKrafters/get-property">
</p>

<ul>
	<li>Gets an object containing value and search feedback info matching a property path.</li>
	<li>Recognizes negative array indexing (e.g., <code>-1</code>, <code>-3</code>).</li>
	<li>Supports global and local <code>Symbol</code> keys (<code>SymbolFor(...)</code>, <code>Symbol(...)</code>, and <code>symbol</code> primitives).</li>
	<li>Supports single/double quoted segments, non-integer bracket keys, and nested bracket sub-paths.</li>
	<li>
		Supports spaces between keys to aid client DX e.g.<br />
		&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>friends[ 0 ].name.first</code><br />
		&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>friends [ 0 ] . name . first</code><br />
		&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>friends . 0 . name . first</code><br />
		etc.
	</li>
</ul>

<p><b>Name:</b> @webkrafters/get-property</p>
<p>
	<b>Install:</b><br />
	<code>npm i -S @webkrafters/get-property</code><br />
	<code>npm i -D @webkrafters/get-property</code>
</p>

## Usage

```ts
import getProperty from '@webkrafters/get-property';
const property = getProperty( data, path, defaultValue? );
// => PropertyInfo
```

## Parameters:
<table>
	<thead>
		<th></th>
		<th>NAME</th>
		<th>DESCRIPTION</th>
		<th>TYPE</th>
		<th>DEFAULT</th>
	</thead>
	<tbody>
		<tr>
			<td>1.</td>
			<td><b>source</b></td>
			<td>Data containing the property searched.</td>
			<td>Any</td>
			<td>N.A.</td>
		</tr>
		<tr>
			<td>2.</td>
			<td><b>path</b></td>
			<td>
				Property path to search e.g.<br />
				<code>'friends.-3.name.last'</code>,<br />
				<code>'friends.[-3].name.last'</code>,<br />
				<code>['friends', -3, 'name', 'last']</code><br />
				<code>'user.SymbolFor(app.id)'</code><br />
				<code>'user[Symbol(meta)].active'</code><br />
				<code>'user."x.y"' or 'user[user-id]'</code><br />
				Negative array indexes, quoted keys, non-integer bracket keys, and Symbols are supported.
			</td>
			<td>
				Integer<br />
				String | Boxed String<br />
				Symbol<br />
				Array&lt;Integer|String|Symbol&gt;
			</td>
			<td>N.A.</td>
		</tr>
		<tr>
			<td>3.</td>
			<td>
				<b>defaultValue</b><br />
				<i>[optional]</i>
			</td>
			<td>
				Fallback value returned in PropertyInfo.value when the target property is not found or <code>null</code> or <code>undefined</code>.
			</td>
			<td>Any</td>
			<td>undefined</td>
		</tr>
	</tbody>
</table>

<h2>Returned Data: <code>PropertyInfo</code></h2>
<table>
	<thead>
		<th></th>
		<th>NAME</th>
		<th>DESCRIPTION</th>
		<th>TYPE</th>
	</thead>
	<tbody>
		<tr>
			<td>1.</td>
			<td><b>_value</b></td>
			<td>
				Actual value found at the property path. Set to <code>undefined</code> if none found.
			</td>
			<td>Any</td>
		</tr>
		<tr>
			<td>2.</td>
			<td><b>exists</b></td>
			<td>true if property path exists on source.</td>
			<td>Boolean</td>
		</tr>
		<tr>
			<td>3.</td>
			<td><b>index</b></td>
			<td>
				Sanitized non-negative array index when the parent is an array and the current key is an integer; otherwise <code>NaN</code>.
			</td>
			<td>Integer</td>
		</tr>
		<tr>
			<td>4.</td>
			<td><b>isSelf</b></td>
			<td>
				true when path points to the root <code>source</code> argument (i.e. <code>path</code> is <code>undefined</code>, <code>''</code> or <code>[]</code>).
			</td>
			<td>Boolean</td>
		</tr>
		<tr>
			<td>5.</td>
			<td><b>key</b></td>
			<td>
				The final resolved key in the <code>path</code> argument list.
			</td>
			<td>
				Integer<br />
				String<br />
				Symbol<br />
				<code>undefined</code>
			</td>
		</tr>
		<tr>
			<td>6.</td>
			<td><b>source</b></td>
			<td>
				Reference to the parent node within <code>source</code>  containing the target property or <code>undefined</code> if traversal stopped earlier or <code>isSelf</code> is true.
			</td>
			<td>
				Array<br />
				Object<br />
				<code>undefined</code>
			</td>
		</tr>
		<tr>
			<td>7.</td>
			<td><b>trail</b></td>
			<td>
				Property path segments representing the farthest valid property/sub property path found.
			</td>
			<td>Array&lt;Integer|String|Symbol&gt;</td>
		</tr>
		<tr>
			<td>8.</td>
			<td><b>value</b></td>
			<td>
				Value returned. Contains <code>defaultValue</code> when _value is <code>null</code>, <code>undefined</code>, or not found.
			</td>
			<td>any</td>
		</tr>
	</tbody>
</table>


## Examples:


### 1. Standard & Negative Index Query

```ts
import getProperty from '@webkrafters/get-property';

const source = {
    address: {
        city: 'Test City',
        state: 'My Province'
    },
    matrix: [
        [ [ 0, 3, 1 ], [ 4, 0, 3 ] ],
        [ [ 4, 1, 9 ], [ 7, 4, 9 ] ],
        [ [ 8, 7, 3 ], [ 0, 3, 1 ] ]
    ],
    registered: {
        time: new Date(),
        timezone: 'Eastern Time'
    },
    tags: [ 
        'test', 'foo', 'bar', 'baz', 'boo', 'tap', 'bak'
    ]
};

const property = getProperty( source, 'registered.timezone', 'Mountain Time' );
// => {
//	_value: 'Eastern Time',
//	exists: true,
//	index: NaN,
//	isSelf: false,
//	key: 'timezone',
//	source: {
// 		time: Date,
// 		timezone: 'Eastern Time'
// 	},
//	trail: [ 'registered', 'timezone' ],
//	value: 'Eastern Time'
// }

getProperty( source, 'tags[ -2 ]' ).value;
// => 'tap'
```

### 2. Symbols, Quoted Keys & Non-Integer Brackets

```ts
const LOCAL_META = Symbol( 'meta' );
const GLOBAL_ID = Symbol.for( 'app.user.id' );
const data = {
    user: {
        [ GLOBAL_ID ]: 42,
        [ LOCAL_META ]: {
            verified: true
        },
        'x.y': 'dotted-value',
        'user-id': 'bracketed-value'
    }
};
getProperty( data, 'user.SymbolFor(app.user.id)' ).value;
// => 42
getProperty( data, 'user[ Symbol(meta) ].verified' ).value;
// => true
getProperty( data, 'user."x.y"' ).value;
// => 'dotted-value'
getProperty( data, 'user[ user-id ]' ).value;
// => 'bracketed-value'
```

### 3. Unsuccessful Query with Fallback `defaultValue`

```ts
const property = getProperty( source, 'matrix[1][0][8]', 'n.a.' );
// => {
//   _value: undefined,
//   exists: false,
//   index: 8,
//   isSelf: false,
//   key: '8',
//   source: [ 4, 1, 9 ],
//   trail: [ 'matrix', 1, 0 ],
//   value: 'n.a.'
// }
```

<br />

# License

MIT
