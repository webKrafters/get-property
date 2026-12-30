import { dotizeWithTokens, type PathInput } from '@webkrafters/path-dotize';

export type KeyType = number | string | symbol;

export interface PropertyInfo<T = unknown> {
	_value: unknown; // Actual value held in object at the property path
	exists: boolean;
	index: number; // Sanitized key corresponding to an index where the parent is an array and the key is alphanumeric integer
	isSelf: boolean; // Where this._value === object [valid when returning the object for an empty property path]
	key: KeyType;
	source: unknown; // Parent object supposedly containing the property at key
	trail: Array<KeyType>; // Property path segment representing the farthest valid property/sub property path found.
	value: T; // Value returned
}

const DEFAULT_VAL = {};
const toString = Object.prototype.toString;

const DQUOTE = 34;   // '"'
const SQUOTE = 39;   // "'"
const DOT = 46;      // '.'
const OPEN_BRK = 91; // '['
const CLOSE_BRK = 93; // ']'

/**
 * An extension of the lodash.get function.
 * @see lodash.get documentation
 */
export function getProperty<V = unknown>(
	source : unknown,
	path? : Array<KeyType | String>,
	defaultValue? : V
) : PropertyInfo<V>;
export function getProperty<V = unknown>(
	source : unknown,
	path? : symbol,
	defaultValue? : V
) : PropertyInfo<V>;
export function getProperty<V = unknown>(
	source : unknown,
	path? : string,
	defaultValue? : V
) : PropertyInfo<V>;
export function getProperty<V = unknown>(
	source : unknown,
	path? : String,
	defaultValue? : V
) : PropertyInfo<V>;
export function getProperty<V = unknown>(
	source : unknown,
	path? : number,
	defaultValue? : V
) : PropertyInfo<V>;
export function getProperty<V = unknown>(
	source : unknown,
	path? : PathInput, 
	defaultValue? : V
) : PropertyInfo<V>;
export function getProperty<V = unknown>(
	source : unknown,
	path? : any,
	defaultValue? : V
) : PropertyInfo<V> {
	defaultValue ??= ( DEFAULT_VAL as V );
	let tokens : Array<KeyType>;
	if( path === undefined ) {
		tokens = [];
	} else if( typeof path === 'symbol' ) {
		tokens = [ path ];
	} else if( Array.isArray( path ) ) {
		tokens = path as Array<KeyType>;
	} else {
		tokens = dotizeWithTokens( path ).tokens;
	}

	const rootTraversable = isTraversableRoot( source );
	let _value: any = rootTraversable ? source : {};
	let exists = true;
	let index = NaN;
	let pLast: KeyType = tokens[ tokens.length - 1 ];
	const trail: Array<KeyType> = [];

	let active = tokens;
	let idx = 0;
	let pending: Array<{ list: Array<KeyType>; next: number }>;
	let totalTokens = tokens.length;

	while( true ) {
		if( idx >= active.length ) {
			if( pending === undefined || pending.length === 0 ) { break }
			const frame = pending.pop()!;
			active = frame.list;
			idx = frame.next;
			continue;
		}
		let p = active[ idx++ ];
		const isFinalToken = idx === active.length && (
			pending === undefined || pending.length === 0
		);
		if( isFinalToken ) { pLast = p }
		index = NaN;
		if( Array.isArray( _value ) && typeof p !== 'symbol' ) {
			let _index = +p;
			if( Number.isInteger( _index ) ) {
				if( _index < 0 ) { _index = _value.length + _index }
				index = _index;
				if( index in _value ) {
					source = _value;
					_value = _value[ index ];
					trail.push( index );
					continue;
				}
			}
		}
		source = _value;
		if( source !== null && source !== undefined ) {
			if( typeof p === 'symbol' ) {
				if( !hasEntry( p, source ) && Symbol.keyFor( p ) === undefined ) {
					const matched = findLocalSymbolByDescription( source, p.description );
					if( matched !== undefined ) {
						p = matched;
						if( isFinalToken ) { pLast = p; }
					}
				}
			} else if( typeof p === 'string' && !hasEntry( p, source ) ) {
				if( isWrappedCodes( p, OPEN_BRK, CLOSE_BRK ) ) {
					const inner = p.slice( 1, -1 );
					if( !hasEntry( inner, source ) && hasNestedPathSyntax( inner ) ) {
						const subTokens = dotizeWithTokens( inner ).tokens;
						totalTokens += subTokens.length - 1;
						idx < active.length && ( pending ??= [] ).push({
							list: active,
							next: idx
						});
						active = subTokens;
						idx = 0;
						continue;
					}
				}
				p = resolveAlternateStringKey( p, source );
				if( isFinalToken ) { pLast = p }
			}
		}
		_value = source?.[ p ];
		if( _value === undefined && !hasEntry( p, source ) ) {
			exists = false;
			break;
		}
		trail.push( p );
	}
	return {
		_value,
		exists,
		index,
		isSelf: totalTokens === 0,
		key: pLast!,
		source: rootTraversable && totalTokens > 0 && totalTokens - trail.length < 2 ? source : undefined,
		trail,
		value: _value ?? ( defaultValue === DEFAULT_VAL ? _value : defaultValue )
	};
}

function findLocalSymbolByDescription( target : unknown, description : string ) : symbol {
	const syms = Object.getOwnPropertySymbols( target );
	for( let i = 0, len = syms.length; i < len; i++ ) {
		const sym = syms[ i ];
		if( Symbol.keyFor( sym ) === undefined && sym.description === description ) {
			return sym;
		}
	}
	return undefined;
}

function hasEntry( key : KeyType, object : unknown ) : boolean {
	try {
		return key in ( object as object );
	} catch {
		return false;
	}
}

function hasNestedPathSyntax( str : string ) : boolean {
	if( isWrappedCodes( str, DQUOTE, DQUOTE ) || isWrappedCodes( str, SQUOTE, SQUOTE ) ) {
		return false;
	}
	for( let i = 0, len = str.length; i < len; i++ ) {
		const c = str.charCodeAt( i );
		if( c === OPEN_BRK || c === DOT ) { return true  }
	}
	return false;
}

function isTraversableRoot( value : unknown ) : boolean {
	return typeof value === 'object' && value !== null && (
		Array.isArray( value ) || toString.call( value ) === '[object Object]'
	);
}

function isWrappedCodes(
	str : string,
	openCode : number,
	closeCode : number
) : boolean {
	return str.length >= 2 &&
		str.charCodeAt( 0 ) === openCode &&
		str.charCodeAt( str.length - 1 ) === closeCode;
}

function resolveAlternateStringKey( key : string, target : unknown ) : string {
	const isDoubleQuoted = isWrappedCodes( key, DQUOTE, DQUOTE );
	const isSingleQuoted = !isDoubleQuoted && isWrappedCodes( key, SQUOTE, SQUOTE );
	if( isDoubleQuoted || isSingleQuoted ) {
		const unquoted = key.slice( 1, -1 );
		if( hasEntry( unquoted, target ) ) { return unquoted }
		const altQuoted = isDoubleQuoted ? `'${ unquoted }'` : `"${ unquoted }"`;
		if( hasEntry( altQuoted, target ) ) { return altQuoted }
		return unquoted;
	}
	if( isWrappedCodes( key, OPEN_BRK, CLOSE_BRK ) ) {
		const inner = key.slice( 1, -1 );
		if( hasEntry( inner, target ) ) { return inner }
		const innerDouble = isWrappedCodes( inner, DQUOTE, DQUOTE );
		const innerSingle = !innerDouble && isWrappedCodes( inner, SQUOTE, SQUOTE );
		if( innerDouble || innerSingle ) {
			const bare = inner.slice( 1, -1 );
			if( hasEntry( bare, target ) ) { return bare }
			const bracketedBare = `[${ bare }]`;
			if( hasEntry( bracketedBare, target ) ) { return bracketedBare }
			const altBracketed = innerDouble ? `['${ bare }']` : `["${ bare }"]`;
			if( hasEntry( altBracketed, target ) ) { return altBracketed }
			return bare;
		}
		const bracketedDouble = `["${ inner }"]`;
		if( hasEntry( bracketedDouble, target ) ) { return bracketedDouble }
		const bracketedSingle = `['${ inner }']`;
		if( hasEntry( bracketedSingle, target ) ) { return bracketedSingle }
	}
	return key;
}

export default getProperty;
