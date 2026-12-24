// Model both directions of the real committed React host path; an unattached expando is not owner evidence.
export function committedHost(host,props){
 const root={tag:3},owner={tag:0,memoizedProps:props,return:root},leaf={tag:5,memoizedProps:{},stateNode:host,return:owner};
 root.stateNode={current:root};root.child=owner;owner.child=leaf;
 host.__reactFiber$fixture=leaf;return host;
}
